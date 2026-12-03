from django.db.models import ProtectedError, Q
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from .models import Categoria, Producto
from .permissions import EsEncargadoOLectura
from .serializers import (
    CategoriaSerializer,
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