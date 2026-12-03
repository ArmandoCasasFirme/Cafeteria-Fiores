from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Categoria, Producto


class UsuarioSerializer(serializers.ModelSerializer):
    # Campo calculado para que React sepa fácil si es encargado o cliente
    rol = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'rol']

    def get_rol(self, obj):
        return 'encargado' if obj.is_staff else 'cliente'


class RegistroSerializer(serializers.ModelSerializer):
    # write_only=True hace que la clave se reciba al crear, pero nunca se devuelva en el JSON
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
            is_staff=False,  # Por seguridad, nadie puede registrarse como encargado
        )
        user.set_password(validated_data['password'])
        user.save()
        return user


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ['id', 'nombre', 'descripcion']


class ProductoSerializer(serializers.ModelSerializer):
    # Muestra el nombre de la categoría en el JSON para no tener que buscarlo en React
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