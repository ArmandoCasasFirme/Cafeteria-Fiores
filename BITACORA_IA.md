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