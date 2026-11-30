# Aplicaciones Web — Semana 5, Tarea 1 (Gestión de Productos)

Proyecto organizado en dos carpetas independientes:

- `backend/` — API REST manual en PHP + MySQL (`conexion.php`, `producto.php`, `api.php`, `database.sql`).
- `frontend/` — Aplicación en Angular + Tailwind CSS conectada a `http://localhost:8000/api.php`.

## Cómo ejecutar en tu computador (Windows + VS Code)

1. **Base de datos MySQL (`sexto`)**
   - Inicia el servicio **MySQL** (por ejemplo desde XAMPP).
   - Importa o ejecuta `backend/database.sql` sobre la base de datos `sexto` desde phpMyAdmin.

2. **Backend PHP (sin mover carpetas a `htdocs`)**
   - Abre una terminal en la carpeta `backend`:
     ```powershell
     cd backend
     php -S localhost:8000
     ```
   - La API quedará disponible en `http://localhost:8000/api.php`.

3. **Frontend Angular**
   - Abre otra terminal en la carpeta `frontend`:
     ```powershell
     cd frontend
     npm install
     ng serve
     ```
   - Abre `http://localhost:4200` en tu navegador.
