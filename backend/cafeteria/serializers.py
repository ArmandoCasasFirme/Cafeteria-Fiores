from django.contrib.auth.models import User
from rest_framework import serializers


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