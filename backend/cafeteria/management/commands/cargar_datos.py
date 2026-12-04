from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, User
from cafeteria.models import Categoria, Producto
from cafeteria.permissions import BARISTA_GROUP_NAME


class Command(BaseCommand):
    help = 'Carga usuarios, categorias y productos iniciales para Cafeteria Fiores'

    def handle(self, *args, **kwargs):
        # 1. Crear usuarios de prueba
        usuarios_data = [
            ('encargado', 'encargado@fiores.cl', 'Camila', 'Rojas', 'fiores123', 'encargado'),
            ('cliente1', 'cliente1@fiores.cl', 'Diego', 'Soto', 'cliente123', 'cliente'),
            ('cliente2', 'cliente2@fiores.cl', 'Valentina', 'Mora', 'cliente123', 'cliente'),
            ('barista', 'barista@fiores.cl', 'Martina', 'Lagos', 'barista123', BARISTA_GROUP_NAME),
        ]

        grupo_barista, _ = Group.objects.get_or_create(name=BARISTA_GROUP_NAME)

        for username, email, nombre, apellido, clave, rol in usuarios_data:
            es_encargado = rol == 'encargado'
            user, creado = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'first_name': nombre,
                    'last_name': apellido,
                    'is_staff': es_encargado,
                    'is_superuser': es_encargado,
                }
            )
            if rol == BARISTA_GROUP_NAME:
                user.is_staff = False
                user.is_superuser = False
                user.groups.add(grupo_barista)
            else:
                user.groups.remove(grupo_barista)
            # set_password encripta la clave para que funcione el login JWT
            user.set_password(clave)
            user.save()

        # 2. Crear 4 categorias
        categorias_data = [
            ('Cafés Calientes', 'Cafés de grano preparados al momento'),
            ('Bebidas Frías', 'Cafés helados, jugos naturales y tés fríos'),
            ('Pastelería', 'Tortas, medialunas y dulces del día'),
            ('Sándwiches', 'Pan recién horneado con ingredientes frescos'),
        ]

        categorias = {}
        for nombre, desc in categorias_data:
            cat, _ = Categoria.objects.get_or_create(
                nombre=nombre,
                defaults={'descripcion': desc}
            )
            categorias[nombre] = cat

        # 3. Crear 20 productos (5 por categoria)
        productos_data = [
            # Cafés Calientes
            ('CAF-01', 'Espresso', 'Shot intenso de café en grano', 2200, 25, 'Cafés Calientes'),
            ('CAF-02', 'Americano', 'Espresso alargado con agua caliente', 2500, 25, 'Cafés Calientes'),
            ('CAF-03', 'Capuccino', 'Espresso con leche vaporizada y espuma', 3200, 20, 'Cafés Calientes'),
            ('CAF-04', 'Latte Vainilla', 'Café con leche cremosa y toque de vainilla', 3600, 18, 'Cafés Calientes'),
            ('CAF-05', 'Mocaccino', 'Espresso con chocolate amargo y leche', 3700, 15, 'Cafés Calientes'),
            # Bebidas Frías
            ('BEB-01', 'Iced Latte', 'Café con leche servido con hielo', 3500, 20, 'Bebidas Frías'),
            ('BEB-02', 'Cold Brew', 'Café macerado en frío por 12 horas', 3800, 12, 'Bebidas Frías'),
            ('BEB-03', 'Limonada Menta Jengibre', 'Limonada natural recién exprimida', 3100, 20, 'Bebidas Frías'),
            ('BEB-04', 'Jugo de Naranja', 'Jugo natural 100% exprimido', 3300, 15, 'Bebidas Frías'),
            ('BEB-05', 'Té Helado Durazno', 'Infusión fría con pulpa de durazno', 2900, 18, 'Bebidas Frías'),
            # Pastelería
            ('PAS-01', 'Medialuna Mantequilla', 'Horneada cada mañana', 1600, 30, 'Pastelería'),
            ('PAS-02', 'Muffin de Arándanos', 'Bizcocho suave con arándanos naturales', 2400, 16, 'Pastelería'),
            ('PAS-03', 'Brownie con Nueces', 'Chocolate intenso con nueces tostadas', 2800, 14, 'Pastelería'),
            ('PAS-04', 'Cheesecake Frutos Rojos', 'Porción individual con salsa de berries', 4200, 10, 'Pastelería'),
            ('PAS-05', 'Kuchen de Manzana', 'Receta casera con canela', 3500, 12, 'Pastelería'),
            # Sándwiches
            ('SAN-01', 'Ave Palta', 'Pechuga de pollo y palta en pan ciabatta', 4900, 12, 'Sándwiches'),
            ('SAN-02', 'Barros Jarpa', 'Jamón pierna y queso fundido en pan molde', 4200, 15, 'Sándwiches'),
            ('SAN-03', 'Caprese', 'Tomate, mozzarella fresca y albahaca', 4600, 10, 'Sándwiches'),
            ('SAN-04', 'Jamón Serrano Queso', 'Jamón serrano, queso mantecoso y rúcula', 5400, 8, 'Sándwiches'),
            ('SAN-05', 'Vegetariano Hummus', 'Hummus, palta, tomate y lechuga', 4500, 10, 'Sándwiches'),
        ]

        for codigo, nombre, desc, precio, stock, cat_nombre in productos_data:
            Producto.objects.get_or_create(
                codigo=codigo,
                defaults={
                    'nombre': nombre,
                    'descripcion': desc,
                    'precio': precio,
                    'stock': stock,
                    'disponible': True,
                    'categoria': categorias[cat_nombre],
                }
            )

        self.stdout.write(self.style.SUCCESS(
            f"Listo! Usuarios: {User.objects.count()} | "
            f"Categorias: {Categoria.objects.count()} | "
            f"Productos: {Producto.objects.count()}"
        ))