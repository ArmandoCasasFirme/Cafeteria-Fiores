# Cafetería Fiores

Aplicación web para administrar el catálogo y los pedidos de una cafetería. El backend está desarrollado con Django REST Framework y expone una API REST; el frontend está construido con React y Vite.

## Aplicación publicada

- **Front End:** https://TU-URL-FRONTEND.onrender.com
- **Back End API:** https://cafeteria-fiores-api-vyqm.onrender.com/api/

## Usuarios de prueba

| Rol | Usuario | Contraseña |
|---|---|---|
| Encargado | `encargado` | `fiores123` |
| Barista | `barista` | `barista123` |
| Cliente | `cliente1` | `cliente123` |
| Cliente | `cliente2` | `cliente123` |

Estos usuarios se crean al ejecutar el comando `cargar_datos`.

## Variables de entorno

Configura las variables en `backend/.env`. No publiques claves secretas ni credenciales reales:

```env
SECRET_KEY=<clave-secreta-de-django>
DEBUG=<True-o-False>
ALLOWED_HOSTS=<hosts-permitidos-separados-por-comas>
CORS_ALLOWED_ORIGINS=<origenes-frontend-separados-por-comas>
```

Configura la URL base de la API en `frontend/.env`:

```env
VITE_API_URL=<url-base-de-la-api-incluyendo-/api>
```

Para desarrollo local, el backend usa `http://127.0.0.1:8000` y Vite normalmente se ejecuta en `http://localhost:5173`. En producción, configura los dominios publicados correspondientes en `ALLOWED_HOSTS` y `CORS_ALLOWED_ORIGINS`.

## Ejecución local

Se requiere Python y Node.js/npm instalados.

### Backend

En PowerShell, desde la raíz del proyecto:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edita `backend/.env` con las variables indicadas arriba. Luego ejecuta las migraciones, carga los datos de prueba e inicia Django:

```powershell
python manage.py migrate
python manage.py cargar_datos
python manage.py runserver
```

El backend quedará disponible en `http://127.0.0.1:8000`.

### Frontend

Abre otra terminal en la raíz del proyecto:

```powershell
cd frontend
Copy-Item .env.example .env
```

Verifica que `frontend/.env` tenga configurada la URL base local de la API y ejecuta:

```powershell
npm install
npm run dev
```

Vite mostrará en la terminal la dirección local del frontend, normalmente `http://localhost:5173`.

## API

Las rutas de la tabla están bajo el prefijo `/api`. Los endpoints protegidos usan el token JWT en el encabezado `Authorization: Bearer <access_token>`, obtenido mediante el inicio de sesión.

| Endpoint | Método HTTP | Descripción | Acceso |
|---|---|---|---|
| `/api/auth/login/` | `POST` | Inicia sesión y entrega tokens JWT. | Público |
| `/api/auth/refresh/` | `POST` | Obtiene un nuevo token de acceso a partir del token de refresco. | Público con token de refresco |
| `/api/auth/registro/` | `POST` | Registra una nueva cuenta de cliente. | Público |
| `/api/me/` | `GET` | Devuelve el perfil del usuario autenticado. | Autenticado |
| `/api/auth/me/` | `GET` | Alias del endpoint de perfil. | Autenticado |
| `/api/categorias/` | `GET`, `POST` | Lista las categorías o crea una categoría. | Lectura pública; creación solo encargado |
| `/api/categorias/{id}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Consulta, reemplaza, actualiza o elimina una categoría. | Lectura pública; cambios solo encargado |
| `/api/productos/` | `GET`, `POST` | Lista o crea productos. Permite filtrar con `categoria`, `disponible` y `buscar`. | Lectura pública; creación solo encargado |
| `/api/productos/{id}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Consulta, reemplaza, actualiza o elimina un producto. | Lectura pública; cambios solo encargado |
| `/api/pedidos/` | `GET`, `POST` | Lista pedidos o crea uno para el usuario autenticado. Los clientes ven sus pedidos y el encargado ve todos. | Autenticado |
| `/api/pedidos/{id}/` | `GET`, `PATCH` | Consulta un pedido o actualiza su estado. | Autenticado; clientes solo ven los propios y solo pueden cancelar pedidos pendientes |
| `/api/pedidos/{id}/estado/` | `PATCH` | Cambia el estado del pedido. | Autenticado; el cliente solo puede cancelar su pedido pendiente, el encargado puede gestionar estados |
