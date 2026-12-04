from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

router = DefaultRouter()
router.register('categorias', views.CategoriaViewSet, basename='categoria')
router.register('productos', views.ProductoViewSet, basename='producto')
router.register('pedidos', views.PedidoViewSet, basename='pedido')

urlpatterns = [
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/registro/', views.registro_usuario, name='registro_usuario'),
    path('auth/me/', views.mi_perfil, name='mi_perfil'),
    path('me/', views.mi_perfil, name='me'),
    path('', include(router.urls)),
]