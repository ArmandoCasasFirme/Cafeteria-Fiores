from django.db import transaction
from django.db.models import ProtectedError, Q
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from .models import Categoria, Producto, Pedido
from .permissions import EsEncargadoOLectura, puede_gestionar_pedidos
from .serializers import (
    CategoriaSerializer,
    PedidoSerializer,
    ProductoSerializer,
    RegistroSerializer,
    UsuarioSerializer,
)


@api_view(['POST'])
@permission_classes([AllowAny])
def registro_usuario(request):
    serializer = RegistroSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response(UsuarioSerializer(user).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def mi_perfil(request):
    serializer = UsuarioSerializer(request.user)
    return Response(serializer.data)


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    permission_classes = [EsEncargadoOLectura]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {'detail': 'No se puede eliminar una categoría que tiene productos asociados.'},
                status=status.HTTP_409_CONFLICT,
            )


class ProductoViewSet(viewsets.ModelViewSet):
    serializer_class = ProductoSerializer
    permission_classes = [EsEncargadoOLectura]

    def get_queryset(self):
        queryset = Producto.objects.select_related('categoria').all()

        categoria_id = self.request.query_params.get('categoria')
        if categoria_id:
            queryset = queryset.filter(categoria_id=categoria_id)

        disponible = self.request.query_params.get('disponible')
        if disponible == 'true':
            queryset = queryset.filter(disponible=True)
        elif disponible == 'false':
            queryset = queryset.filter(disponible=False)

        buscar = self.request.query_params.get('buscar')
        if buscar:
            queryset = queryset.filter(
                Q(nombre__icontains=buscar) | Q(codigo__icontains=buscar)
            )

        return queryset

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {'detail': 'No se puede eliminar un producto que ya está en un pedido.'},
                status=status.HTTP_409_CONFLICT,
            )


class PedidoViewSet(viewsets.ModelViewSet):
    serializer_class = PedidoSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_queryset(self):
        user = self.request.user
        queryset = Pedido.objects.select_related('cliente').prefetch_related('detalles__producto').all()

        # Los clientes ven sus pedidos; encargado y barista ven todos.
        if not puede_gestionar_pedidos(user):
            queryset = queryset.filter(cliente=user)

        estado = self.request.query_params.get('estado')
        if estado:
            queryset = queryset.filter(estado=estado)

        return queryset

    def perform_create(self, serializer):
        serializer.save(cliente=self.request.user)

    def _cambiar_estado(self, request, pedido):
        nuevo_estado = request.data.get('estado')
        estados_validos = [opcion[0] for opcion in Pedido.ESTADOS]

        if nuevo_estado not in estados_validos:
            return Response(
                {'detail': f'Estado inválido. Opciones: {", ".join(estados_validos)}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if pedido.estado in ['Entregado', 'Cancelado']:
            return Response(
                {'detail': 'No se puede modificar un pedido que ya fue entregado o cancelado.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Un cliente solo puede cancelar su propio pedido si aún está Pendiente
        if not puede_gestionar_pedidos(request.user):
            if nuevo_estado != 'Cancelado' or pedido.estado != 'Pendiente':
                return Response(
                    {'detail': 'Solo puedes cancelar tu pedido mientras esté en estado Pendiente.'},
                    status=status.HTTP_403_FORBIDDEN,
                )

        with transaction.atomic():
            if nuevo_estado == 'Cancelado':
                for detalle in pedido.detalles.select_related('producto').all():
                    prod = detalle.producto
                    prod.stock += detalle.cantidad
                    if prod.stock > 0:
                        prod.disponible = True
                    prod.save()

            pedido.estado = nuevo_estado
            pedido.save()

        return Response(PedidoSerializer(pedido).data)

    def partial_update(self, request, *args, **kwargs):
        pedido = self.get_object()
        return self._cambiar_estado(request, pedido)

    @action(detail=True, methods=['patch'], url_path='estado')
    def cambiar_estado(self, request, pk=None):
        pedido = self.get_object()
        return self._cambiar_estado(request, pedido)