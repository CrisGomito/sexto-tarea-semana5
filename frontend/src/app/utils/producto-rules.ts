import {
  CampoOrdenProducto,
  DireccionOrden,
  IEstadoStock,
  IProducto,
  IResumenInventario,
} from '../interfases/iproducto';

export const PRODUCTOS_INICIALES: IProducto[] = [
  {
    id: 1,
    codigo: 'PRD-1001',
    nombre: 'Teclado Mecánico Keychron K2',
    categoria: 'Periféricos',
    precio: 89.9,
    stock: 18,
    descripcion:
      'Teclado inalámbrico compacto 75% con switches táctiles marrones y retroiluminación blanca.',
    fecha_registro: '2026-11-24 09:15:00',
  },
  {
    id: 2,
    codigo: 'PRD-1002',
    nombre: 'Monitor Dell UltraSharp 27" 4K',
    categoria: 'Electrónica',
    precio: 549.0,
    stock: 7,
    descripcion:
      'Panel IPS UHD con calibración de fábrica, hub USB-C de 90W y soporte ergonómico ajustable.',
    fecha_registro: '2026-11-25 11:30:00',
  },
  {
    id: 3,
    codigo: 'PRD-1003',
    nombre: 'Mouse Logitech MX Master 3S',
    categoria: 'Periféricos',
    precio: 99.5,
    stock: 24,
    descripcion:
      'Sensor óptico de 8000 DPI, rueda electromagnética MagSpeed y clics silenciosos.',
    fecha_registro: '2026-11-26 14:10:00',
  },
  {
    id: 4,
    codigo: 'PRD-1004',
    nombre: 'Audífonos Sony WH-1000XM5',
    categoria: 'Audio',
    precio: 329.0,
    stock: 4,
    descripcion:
      'Cancelación activa de ruido multicanal, hasta 30 horas de batería y conexión multipunto.',
    fecha_registro: '2026-11-27 16:45:00',
  },
  {
    id: 5,
    codigo: 'PRD-1005',
    nombre: 'Silla Ergonómica Mesh Pro',
    categoria: 'Oficina',
    precio: 265.0,
    stock: 11,
    descripcion:
      'Respaldo de malla transpirable, soporte lumbar regulable y reposabrazos 3D.',
    fecha_registro: '2026-11-28 10:20:00',
  },
  {
    id: 6,
    codigo: 'PRD-1006',
    nombre: 'Hub USB-C 8 en 1 Aluminio',
    categoria: 'Accesorios',
    precio: 42.75,
    stock: 0,
    descripcion:
      'Adaptador multipuerto con HDMI 4K, Ethernet Gigabit, lector SD y carga rápida PD 100W.',
    fecha_registro: '2026-11-29 08:05:00',
  },
];

export interface ResultadoValidacion {
  valido: boolean;
  errores: string[];
  normalizado?: Omit<IProducto, 'id' | 'fecha_registro'>;
}

export function validarProducto(datos: unknown): ResultadoValidacion {
  if (!datos || typeof datos !== 'object') {
    return {
      valido: false,
      errores: ['Los datos del producto no tienen un formato válido.'],
    };
  }

  const entrada = datos as Record<string, unknown>;
  const errores: string[] = [];

  const codigo = String(entrada['codigo'] ?? '').trim().toUpperCase();
  const nombre = String(entrada['nombre'] ?? '').trim();
  const categoria = String(entrada['categoria'] ?? '').trim();
  const descripcion = String(entrada['descripcion'] ?? '').trim();
  const precioNum = Number(entrada['precio']);
  const stockNum = Number(entrada['stock']);

  if (codigo.length < 3 || codigo.length > 30) {
    errores.push('El código es obligatorio y debe tener entre 3 y 30 caracteres.');
  }

  if (nombre.length < 2 || nombre.length > 120) {
    errores.push('El nombre es obligatorio y debe tener entre 2 y 120 caracteres.');
  }

  if (!categoria || categoria.length > 60) {
    errores.push('La categoría es obligatoria.');
  }

  if (!Number.isFinite(precioNum) || precioNum <= 0) {
    errores.push('El precio debe ser un número mayor a 0.');
  }

  if (!Number.isInteger(stockNum) || stockNum < 0) {
    errores.push('El stock debe ser un número entero mayor o igual a 0.');
  }

  if (descripcion.length > 300) {
    errores.push('La descripción no puede superar los 300 caracteres.');
  }

  if (errores.length > 0) {
    return { valido: false, errores };
  }

  return {
    valido: true,
    errores: [],
    normalizado: {
      codigo,
      nombre,
      categoria,
      precio: Math.round(precioNum * 100) / 100,
      stock: stockNum,
      descripcion,
    },
  };
}

export function filtrarProductos(
  productos: readonly IProducto[],
  terminoBusqueda: string,
  categoriaActiva: string,
): IProducto[] {
  const termino = terminoBusqueda.trim().toLowerCase();

  return productos.filter((producto) => {
    const coincideCategoria =
      !categoriaActiva ||
      categoriaActiva === 'Todas' ||
      producto.categoria === categoriaActiva;

    if (!coincideCategoria) {
      return false;
    }

    if (!termino) {
      return true;
    }

    return (
      producto.codigo.toLowerCase().includes(termino) ||
      producto.nombre.toLowerCase().includes(termino) ||
      producto.categoria.toLowerCase().includes(termino) ||
      producto.descripcion.toLowerCase().includes(termino)
    );
  });
}

export function ordenarProductos(
  productos: readonly IProducto[],
  campo: CampoOrdenProducto,
  direccion: DireccionOrden,
): IProducto[] {
  const factor = direccion === 'asc' ? 1 : -1;

  return [...productos].sort((a, b) => {
    if (campo === 'id') {
      return ((a.id ?? 0) - (b.id ?? 0)) * factor;
    }
    if (campo === 'precio') {
      return (a.precio - b.precio) * factor;
    }
    if (campo === 'stock') {
      return (a.stock - b.stock) * factor;
    }
    if (campo === 'codigo') {
      return a.codigo.localeCompare(b.codigo, 'es') * factor;
    }
    return a.nombre.localeCompare(b.nombre, 'es') * factor;
  });
}

export function calcularResumenInventario(
  productos: readonly IProducto[],
): IResumenInventario {
  let totalUnidades = 0;
  let valorInventario = 0;
  let stockBajo = 0;

  for (const producto of productos) {
    totalUnidades += producto.stock;
    valorInventario += producto.precio * producto.stock;
    if (producto.stock <= 5) {
      stockBajo += 1;
    }
  }

  return {
    totalProductos: productos.length,
    totalUnidades,
    valorInventario: Math.round(valorInventario * 100) / 100,
    stockBajo,
  };
}

export function clasificarStock(stock: number): IEstadoStock {
  if (stock <= 0) {
    return { etiqueta: 'Agotado', nivel: 'error' };
  }
  if (stock <= 5) {
    return { etiqueta: 'Stock bajo', nivel: 'warning' };
  }
  return { etiqueta: 'Disponible', nivel: 'ok' };
}

export function formatearMoneda(monto: number): string {
  return new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(monto);
}
