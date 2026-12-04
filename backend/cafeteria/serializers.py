from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import serializers
from .models import Categoria, Producto, Pedido, DetallePedido
from .permissions import obtener_rol_usuario


class UsuarioSerializer(serializers.ModelSerializer):
    rol = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'rol']

    def get_rol(self, obj):
        return obtener_rol_usuario(obj)


class RegistroSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password']

    def create(self, validated_data):
        user = User(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            is_staff=False,
        )
        user.set_password(validated_data['password'])
        user.save()
        return user


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ['id', 'nombre', 'descripcion']


class ProductoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)

    class Meta:
        model = Producto
        fields = [
            'id', 'codigo', 'nombre', 'descripcion',
            'precio', 'stock', 'disponible',
            'categoria', 'categoria_nombre',
        ]

    def validate_precio(self, value):
        if value <= 0:
            raise serializers.ValidationError('El precio debe ser mayor a 0.')
        return value

    def validate_stock(self, value):
        if value < 0:
            raise serializers.ValidationError('El stock no puede ser negativo.')
        return value


class DetallePedidoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto_codigo = serializers.CharField(source='producto.codigo', read_only=True)

    class Meta:
        model = DetallePedido
        fields = [
            'id', 'producto', 'producto_codigo', 'producto_nombre',
            'cantidad', 'precio_unitario', 'subtotal',
        ]


class ItemPedidoInputSerializer(serializers.Serializer):
    producto = serializers.PrimaryKeyRelatedField(queryset=Producto.objects.all())
    cantidad = serializers.IntegerField(min_value=1)


class PedidoSerializer(serializers.ModelSerializer):
    cliente_username = serializers.CharField(source='cliente.username', read_only=True)
    detalles = DetallePedidoSerializer(many=True, read_only=True)
    items = ItemPedidoInputSerializer(many=True, write_only=True)

    class Meta:
        model = Pedido
        fields = [
            'id', 'cliente', 'cliente_username', 'fecha_creacion',
            'hora_retiro', 'observacion', 'estado', 'total',
            'detalles', 'items',
        ]
        read_only_fields = ['cliente', 'fecha_creacion', 'estado', 'total']

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError('El pedido debe tener al menos un producto.')
        return value

    def create(self, validated_data):
        items_data = validated_data.pop('items')

        # Si cualquier producto falla en stock, atomic deshace todo el pedido
        with transaction.atomic():
            pedido = Pedido.objects.create(**validated_data)
            total_pedido = 0

            for item in items_data:
                producto = Producto.objects.select_for_update().get(pk=item['producto'].id)
                cantidad = item['cantidad']

                if not producto.disponible:
                    raise serializers.ValidationError(
                        {'items': f'El producto "{producto.nombre}" no está disponible.'}
                    )

                if producto.stock < cantidad:
                    raise serializers.ValidationError(
                        {'items': f'Stock insuficiente para "{producto.nombre}" (disponible: {producto.stock}).'}
                    )

                # Descontar stock y marcar no disponible si llega a 0
                producto.stock -= cantidad
                if producto.stock == 0:
                    producto.disponible = False
                producto.save()

                precio_vigente = producto.precio
                subtotal = precio_vigente * cantidad
                total_pedido += subtotal

                DetallePedido.objects.create(
                    pedido=pedido,
                    producto=producto,
                    cantidad=cantidad,
                    precio_unitario=precio_vigente,
                    subtotal=subtotal,
                )

            pedido.total = total_pedido
            pedido.save()

        return pedido