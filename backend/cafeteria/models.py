from django.db import models
from django.contrib.auth.models import User


class Categoria(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    descripcion = models.TextField(blank=True, default='')

    class Meta:
        ordering = ['id']

    def __str__(self):
        return self.nombre


class Producto(models.Model):
    codigo = models.CharField(max_length=20, unique=True)
    nombre = models.CharField(max_length=120)
    descripcion = models.TextField(blank=True, default='')
    precio = models.IntegerField()
    stock = models.IntegerField(default=0)
    disponible = models.BooleanField(default=True)
    # PROTECT evita borrar categorías con productos (para responder 409)
    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.PROTECT,
        related_name='productos'
    )

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f"{self.codigo} - {self.nombre}"


class Pedido(models.Model):
    ESTADOS = [
        ('Pendiente', 'Pendiente'),
        ('En preparación', 'En preparación'),
        ('Listo', 'Listo'),
        ('Entregado', 'Entregado'),
        ('Cancelado', 'Cancelado'),
    ]

    cliente = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name='pedidos'
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    hora_retiro = models.TimeField()
    observacion = models.TextField(blank=True, default='')
    estado = models.CharField(max_length=20, choices=ESTADOS, default='Pendiente')
    total = models.IntegerField(default=0)

    class Meta:
        ordering = ['-fecha_creacion']

    def __str__(self):
        return f"Pedido #{self.id} - {self.cliente.username} ({self.estado})"


class DetallePedido(models.Model):
    pedido = models.ForeignKey(
        Pedido,
        on_delete=models.CASCADE,
        related_name='detalles'
    )
    # PROTECT evita borrar productos que ya estén en pedidos (para responder 409)
    producto = models.ForeignKey(
        Producto,
        on_delete=models.PROTECT,
        related_name='detalles_pedido'
    )
    cantidad = models.PositiveIntegerField()
    # Guarda el precio que tenía el producto al momento de pedir
    precio_unitario = models.IntegerField()
    subtotal = models.IntegerField()

    def __str__(self):
        return f"{self.cantidad}x {self.producto.nombre} (Pedido #{self.pedido.id})"