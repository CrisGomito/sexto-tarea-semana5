# Aplicaciones Web — Semana 5, Tarea 1 (Gestión de Productos)

Proyecto completo con **Backend en PHP + MySQL** (carpeta `backend/`) y **Frontend en Angular + Tailwind CSS** (carpeta `src/`), estructurado en base al ejercicio de clase (`Sexto_OM26/Semana 5`) para consultar (listar en tabla) e insertar registros de la entidad **Productos**, además de permitir edición y eliminación.

## Estructura del proyecto

- `backend/conexion.php` — Clase `Conexion` hacia MySQL (`localhost`, usuario `root`, contraseña vacía `""`, base de datos `sexto`).
- `backend/producto.php` — Clase `Producto` con consultas preparadas (`listar`, `buscar`, `insertar`, `actualizar`, `eliminar`).
- `backend/api.php` — API REST JSON (`GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`) con validación y CORS para `http://localhost:4200`.
- `backend/database.sql` — Script para crear la tabla `productos` dentro de la base de datos `sexto` e insertar datos iniciales.
- `src/app/interfases/iproducto.ts` — Interfaz TypeScript `IProducto`.
- `src/app/config/api.config.ts` — URL de conexión a la API PHP local (`http://localhost/sexto/backend/api.php`).
- `src/app/services/producto.ts` — Servicio Angular (`HttpClient`) para consumir la API (`todos`, `uno`, `insertar`, `editar`, `eliminar`).
- `src/app/views/productos/` — Vista principal con tabla de productos, búsqueda, filtro por categoría y resumen.
- `src/app/views/productos/nuevo-producto/` — Formulario reactivo para insertar y editar productos.

## Cómo ejecutar en tu computador (Windows + VS Code + XAMPP)

1. **Base de datos MySQL (`sexto`)**
   - Inicia **Apache** y **MySQL** en XAMPP/WAMP/Laragon.
   - Abre phpMyAdmin, selecciona la base de datos `sexto` y ejecuta el script `backend/database.sql`.

2. **Backend PHP**
   - Copia la carpeta `backend` dentro de `C:\xampp\htdocs\sexto\backend\` (de modo que la API quede accesible en `http://localhost/sexto/backend/api.php`).
   - Si usas otra carpeta dentro de `htdocs`, actualiza `PHP_API_URL` en `src/app/config/api.config.ts`.

3. **Frontend Angular (VS Code)**
   - Abre la carpeta del proyecto en Visual Studio Code y ejecuta en la terminal:
     ```powershell
     npm install
     ng serve
     ```
   - Abre `http://localhost:4200` en tu navegador. En el puerto `4200`, la aplicación se conecta automáticamente a `http://localhost/sexto/backend/api.php`.
