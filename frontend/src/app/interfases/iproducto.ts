export interface IProducto {
  id?: number;
  codigo: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  descripcion: string;
  fecha_registro?: string;
}

export interface IRespuestaApi {
  estado: boolean;
  id?: number;
  mensaje?: string;
}

export const CATEGORIAS_PRODUCTO = [
  'Electrónica',
  'Periféricos',
  'Oficina',
  'Audio',
  'Accesorios',
] as const;

export type CampoOrdenProducto = 'id' | 'codigo' | 'nombre' | 'precio' | 'stock';
export type DireccionOrden = 'asc' | 'desc';

export interface IResumenInventario {
  totalProductos: number;
  totalUnidades: number;
  valorInventario: number;
  stockBajo: number;
}

export interface IEstadoStock {
  etiqueta: 'Agotado' | 'Stock bajo' | 'Disponible';
  nivel: 'error' | 'warning' | 'ok';
}
