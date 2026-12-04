from datetime import time

from django.contrib.auth.models import Group, User
from rest_framework.test import APITestCase
from .models import Categoria, Pedido, Producto
from .permissions import BARISTA_GROUP_NAME


class BaristaAccessTests(APITestCase):
    def setUp(self):
        grupo_barista, _ = Group.objects.get_or_create(name=BARISTA_GROUP_NAME)
        self.barista = User.objects.create_user(username='barista', password='barista123')
        self.barista.groups.add(grupo_barista)
        self.cliente = User.objects.create_user(username='cliente', password='cliente123')
        self.categoria = Categoria.objects.create(nombre='Cafés')
        self.producto = Producto.objects.create(
            codigo='CAF-01',
            nombre='Espresso',
            precio=2200,
            stock=10,
            categoria=self.categoria,
        )
        self.pedido = Pedido.objects.create(
            cliente=self.cliente,
            hora_retiro=time(10, 0),
        )
        self.client.force_authenticate(user=self.barista)

    def test_profile_returns_barista_role(self):
        response = self.client.get('/api/me/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['rol'], 'barista')

    def test_barista_can_view_and_advance_other_customers_orders(self):
        otro_cliente = User.objects.create_user(username='otro', password='cliente123')
        otro_pedido = Pedido.objects.create(
            cliente=otro_cliente,
            hora_retiro=time(11, 0),
        )

        response = self.client.get('/api/pedidos/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            {pedido['id'] for pedido in response.data['results']},
            {self.pedido.id, otro_pedido.id},
        )

        for estado in ('En preparación', 'Listo', 'Entregado'):
            response = self.client.patch(
                f'/api/pedidos/{self.pedido.id}/estado/',
                {'estado': estado},
                format='json',
            )
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.data['estado'], estado)

    def test_barista_cannot_mutate_categories_or_products(self):
        responses = [
            self.client.post('/api/categorias/', {}, format='json'),
            self.client.patch(f'/api/categorias/{self.categoria.id}/', {}, format='json'),
            self.client.delete(f'/api/categorias/{self.categoria.id}/'),
            self.client.post('/api/productos/', {}, format='json'),
            self.client.patch(f'/api/productos/{self.producto.id}/', {}, format='json'),
            self.client.delete(f'/api/productos/{self.producto.id}/'),
        ]

        for response in responses:
            self.assertEqual(response.status_code, 403)
