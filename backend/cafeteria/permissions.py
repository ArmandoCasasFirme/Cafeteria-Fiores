from rest_framework.permissions import BasePermission, SAFE_METHODS


BARISTA_GROUP_NAME = 'barista'


def es_barista(user):
    return bool(
        user
        and user.is_authenticated
        and user.groups.filter(name=BARISTA_GROUP_NAME).exists()
    )


def puede_gestionar_pedidos(user):
    return bool(user and user.is_authenticated and (user.is_staff or es_barista(user)))


def obtener_rol_usuario(user):
    if user.is_staff:
        return 'encargado'
    if es_barista(user):
        return 'barista'
    return 'cliente'


class EsEncargadoOLectura(BasePermission):
    """
    Cualquiera puede ver (GET), pero solo el encargado (is_staff)
    puede crear, editar o eliminar.
    """
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )