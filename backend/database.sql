-- Script SQL para la base de datos existente: sexto
-- Aplicaciones Web - Semana 5 - Tarea 1 (Entidad: productos)

USE sexto;

CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(120) NOT NULL,
    categoria VARCHAR(60) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    descripcion VARCHAR(300) NOT NULL DEFAULT '',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO productos (codigo, nombre, categoria, precio, stock, descripcion) VALUES
('PRD-1001', 'Teclado Mecánico Keychron K2', 'Periféricos', 89.90, 18, 'Teclado inalámbrico compacto 75% con switches táctiles marrones y retroiluminación blanca.'),
('PRD-1002', 'Monitor Dell UltraSharp 27" 4K', 'Electrónica', 549.00, 7, 'Panel IPS UHD con calibración de fábrica, hub USB-C de 90W y soporte ergonómico ajustable.'),
('PRD-1003', 'Mouse Logitech MX Master 3S', 'Periféricos', 99.50, 24, 'Sensor óptico de 8000 DPI, rueda electromagnética MagSpeed y clics silenciosos.'),
('PRD-1004', 'Audífonos Sony WH-1000XM5', 'Audio', 329.00, 4, 'Cancelación activa de ruido multicanal, hasta 30 horas de batería y conexión multipunto.'),
('PRD-1005', 'Silla Ergonómica Mesh Pro', 'Oficina', 265.00, 11, 'Respaldo de malla transpirable, soporte lumbar regulable y reposabrazos 3D.'),
('PRD-1006', 'Hub USB-C 8 en 1 Aluminio', 'Accesorios', 42.75, 0, 'Adaptador multipuerto con HDMI 4K, Ethernet Gigabit, lector SD y carga rápida PD 100W.');
