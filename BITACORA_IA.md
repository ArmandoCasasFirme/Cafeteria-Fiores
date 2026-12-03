avances con la IA

1. Partir el proyecto y levantar django

lo que le pedi a la ia: le pase el pdf de la evaluacion y le pedi que me ayudara paso a paso con cosas simples, partiendo desde que abrir y como armar todo.

lo que me entrego: Me entrego pasos para crear el repositorio en github (ya lo sabia pero aun asi lo pedi por si las dudas), el .gitignore(esto no sabia como hacerlo), crear el entorno virtual, instalar las librerias de django y armar la app "cafeteria".

lo que acepte o cambie: Use la gran mayoria de cosas que me entrego debido a que ya se como hacerlas a excepcion del .gitignore y que tuve que cambiar la terminal a command prompt para poder activar el "venv". asi como hacer manualmente las migraciones antes de prender el servidor, ya que la ia se olvido de hacerlas.


2. Configurar settings.py y el archivo .env

lo que le pedi a la ia: le pedi ayuda para configurar settings.py con el .env. despues le pregunte porque me salia subrayado en una linea el "dotenv" y al probar "python manage.py check" me tiraba error de que no encontraba el dotenv, e incluso no encontraba "rest_framework".

lo que me entrego: me cambio por completo el codigo de settings.py, el .env y .env_example. para el error me dijo que instalara y corriera los comandos usando directamente "venv\scripts\activate" y que eligiera python.exe del venv manualmente dentro de el buscador de vs code.

lo que acepte o cambie: deje la configuracion igual a como me la paso la ia, revise con git status que el .env no se subiera a github y probe que "python manage.py check" ya no me tiraba errores.


3. Crear las tablas de la base de datos en models.py

lo que le pedi a la ia: le pedi los modelos de categoria, producto, pedido y detalle pedido.

lo que me entrego: me entrego el codigo con las 4 tablas (categoria, producto, pedido y detallePedido) dentro de models.py

lo que acepte o cambie: cambie los .CASCADE por .PROTECT para que no se borraran los productos ni pedidos por error y luego poder devolver el error 409.


4. Cargar datos de prueba con un comando propio

lo que le pedi a la ia: le pedi una forma simple de cargar los datos iniciales (1 encargado, 2 clientes, 4 categorias y 20 productos).

lo que me entrego: me entrego un comando de django dentro de "management/commands/" que usa "get_or_create" para que los datos no se repitan si se corre 2 veces lo mismo.

lo que acepte o cambie: acepte el comando y me asgure de que las claves de los usuarios se guardaran encriptadas con "set_password".


5. Armar el login con JWT, registro y perfil

lo que le pedi a la ia: le pedi hacer de manera simple las rutas de autenticacion con JWT para iniciar sesion, refrescar el toke, registrar clientes y ver el perfil.

lo que me entrego: los serializers ("UsuarioSerializer" y "RegistroSerializer"), dos vistas simples con "@api_view" y las rutas de "cafeteria/urls.py" conectada con "config/urls.py".

lo que acepte o cambie: use el codigo que me dio la ia porque es facil de entender y probe directamente en el navegador que "/api/auth/me/" tirara 401 sin token y que "/api/auth/login/" devolviera los tokens de access y refresh.


6. Crear el catalogo publico y el CRUD de categorias y productos

lo que le pedi a la ia: le pedi armar los endpoints de categorias y productos con filtros simples, por paginacion y permisos para que solo el encargado pueda crear, editar y borrar cosas del catalogo.

lo que me entrego: me entrego un permiso propio ("EsEncargadoOLectura"), los serializers con validaciones de precio y stock, dos "ModelViewSet" con filtros por categoria/disponible/busqueda y las rutas con "DefaultRouter".

lo que acepte o cambie: acepte los ViewSets porque dejan el codigo bastante corto para los resultados que me dio con otros prompts. al final probe en el navegador la paginacion de 20 productos y la busqueda por nombre.


7. Crear los endpoints de pedidos con descuento de stock y cambio de estado

lo que le pedi a la ia: le pedi armar la ruta de "/api/pedidos/" para que los clientes puedan hacer pedidos con varios productos, que se descuente el stock automaticamente y que el encargado o cliente pueda cambiar el estado de estos (el cliente solo tiene permitido alterar el valor total de stock, haciendo que disminuya cuando lo agrega).

lo que me entrego: el "pedidoSerializer" con "transaction.atomic()" para validar stock y calcular el total, y el "pedidoViewSet" que filtra los pedidos por usuario y maneja los cambios de estado y sus cancelaciones.

lo que acepte o cambie: acepte la logica y probe con "cliente1", al crear un pedido de 2 productos se calculara el total del valor y bajara automaticamente el stock dentro de productos.


8. Crear el frontend en react con vite y conectar axios con JWT

lo que le pedi a la ia: le pedi armar la carpeta que corresponde al frontend con ese nombre separa del backend usando react con vite, instalar axios y react router, y tambien dejar listo el archivo que manda el toke JWT.

lo que me entrego: me dio los comandos para crear el proyecto con vite, los archivos ".env" y ".env.example", y el cliente "src/api/axios.js" con interceptores para mandar el token  renovarlo si es que se vence.

lo que acepte o cambie: tuve que corregir el uso de process.env por "import.meta.env.VITE_API_URL" porque vite usa esa sintaxis (se lo consulte a la ia). probe a prender el servidor en el puerto por defecto "5173" y cargo bien.


9. Armar el contexto de autenticacion, barra de navegacion, login y registro en react

lo que le pedi a la ia: le pedi crear de forma simple y de modo que hasta un principiante lo pueda entender, que la sesion sea global en react "authcontext", una barra superior que cambie segun el rol, y las pantallas de login y registro directamente conectadas a django.

lo que me entrego: authcontext.jsx con localStorage, los formularios "login.jsx" y "registro.jsx", las rutas y estilos base en "index.css".

lo que acepte o cambie: corregi un poco el flujo de login para que despues de obtener los tokens, llamen a "/api/auth/me/" y asi cargue el rol entre encargado y cliente. probe ambos roles y el registro dentro del navegador y todo funciona.


10. Crear la carta publica con filtros, paginacion y carrito de pedidos

lo que le pedi a la ia: le pedi armar la vista principal de la carta en React con busqueda, filtro por categoria, paginacion y un carrito lateral para confirmar pedidos.

lo que me entrego: el componente "catalogo.jsx" conectado a categorias, productos y pedidos, junto con estilos CSS grid.

lo que acepte o cambie: tuve que ajustar un poco la lectura de productos para usar "res.data.results" en lugar de "res.data" por la paginacion de django. probe a filtrar, cambiar de pagina y confirmar un pedido con la cuenta de "cliente1" y funciona.


11. Crear la vista de Mis pedidos (cliente) y gestion de los pedidos (encargado)

lo que le pedi a la ia: le pedi armar la pantalla principal del apartado de los pedidos, para que los clientes puedan ver sus pedidos y puedan cancelar los que esten pendientes, y el encargado vea todos los pedidos y pueda cambiar sus estados en caso de que estos no hayan sido cancelados.

lo que me entrego: el componente de pedidos con proteccion de ruta mediante "navigate", filtro por estado, paginacion y botones dinamicos segun el rol del usuario logueado.

lo que acepte o cambie: asegure que los valores enviados coincidan exactamente con las opciones de django (en preparacion, listo, entregado, cancelado) y actualice la tarjeta en memoria sin recargar toda la pagina.


12. Crear el panel de administracion de carta para el encargado

lo que le pedi a la ia: le pedi armar la pantalla principal que vera el admin para editar datos, de manera que solo el encargado pueda crear, editar, eliminar productos y categorias.

lo que me entrego: el componente de adminCarta.jsx con pestañas para productos y categorias, formularios de creacion/edicion, tablas y manejo de errores.

lo que acepte o cambie: agregue una funcion para leer tanto "detalles" (cuando django responde "409 conflict" por registros protegidos) como los errores por campo del serializer. probe editando productos y validando el bloqueo que se hace con 409 al tratar de borrar categorias que aun mantienen stock o que aun estan en uso.
-----------------------------------------------


Errores de la IA que encontre

Error 1: intentar prender el servidor sin hacer antes las migraciones

que paso: la IA me dijo que corriera el comando de "python manage.py runserver" apenas termine de crear el proyecto, sin aplicar antes las migraciones.

como me di cuenta: al intentar prender el servidor me comenzaron a salir textos en rojo diciendo que tenia 18 migraciones sin aplicar.

como lo arregle: pare el servidor con CTRL+C, hice las migraciones con "python manage.py migrate" y nuevamente intente prender el servidor, esta vez sin textos rojos y corrio normal.


Error 2: usar "CASCADE" en lugar de "PROTECT" en los modelos

que paso: en la primera idea de modelos que me entrego la ia, esta uso "on_delete=models.CASCADE" en todas las relaciones, con esto se borrarian los detalles de los pedidos si alguien elimina una categoria o un producto.

como me di cuenta: al revisar la pauta vi que se pedia que se impidiera el borrar una categoria con productos o productos que esten siendo usados en pedidos y que responda con 409.

como lo arregle: cambie los CASCADE por PROTECT en producto.categoria y dentro de detallePedido.producto antes de hacer las migraciones.


Error 3: ruta mal escrita en "auth_password_validators" dentro de settings.py

que paso: la ia escribio "django.contrib.auth.validation" en vez de escribir "django.contrib.auth.password_validation" dentro de settings.py.

como me di cuenta: al usar "python manage.py cargar_datos" para crear los usuariios de prueba, la terminal devolvio "moduleNotFoundError: no module named "django.contrib.auth.validation".

como lo arregle: corregi las 4 lineas correspondientes dentro de settings.py a "password_validation", probe nuevamente que cargar_datos.py guardara la clave del primer usuario que quedo a medias en mitad de la primera prueba y volvi a correr el comando esta vez sin errores.


Error 4: al borrar una categoria con productos la API tiraba error 500 en lugar de el error 409

que paso: al usar "ModelViewSet" normal junto con 'models.PROTECT', intentar borrar una categoria que ya tiene productos lanza 'ProtectedError' y django responde un error 500 de servidor caido.

como me di cuenta: Revisando los requisitos funcionales lei que exigen bloquear el borrado devolviendo un codigo "409 conflict" con un mensaje claro.

como lo arregle: le pedi a la ia que lo cambiara para que el codigo quede acorde a los requisitos exigidos, con lo cual corrigio los errores y quedo bien.


Error 5: Crear pedidos sin transaccion atomica ni devolucion de stock al cancelar

que paso: al armar la creacion de los pedidos que contienen varios productos, guardar el pedido antes de validar todos los items puede dejar pedidos a medio armar o desconectar stock si el segundo producto llegara a fallar. ademas faltaba devolver el stock cuando un pedido se cancela.

como me di cuenta: me puse a pensar en que pasaria si un cliente pide 2 cosas o mas y la segunda no tiene stock, o si cancela un pedido recien hecho.

como lo arregle: le pedi a la ia que en la creacion de los pedidos revierta todo si es que llegara a faltar stock en algun articulo y le pedi que agregara la suma del stock de vuelta cuando un pedido pasa a estado de "cancelado".


Error 6: usar process.env.REACT_APP_API_URL en lugar de usar import.meta.env en Vite

que paso: al configurar la url de la api en react, la ia uso "process.env.REACT_APP_API_URL" que corresponde a Create react app en vez de la forma de Vite.

como me di cuenta: al abrir la pagina en el navegador esta se quedaba en blanco y la consola del navegador tiraba el mensaje a modo de error "ReferenceError: process is not defined".

como lo arregle: le pedi a la misma ia que lo analise bien y lo corrija, de modo que cambio el nombre de la variable en el .env por "VITE_API_URL".