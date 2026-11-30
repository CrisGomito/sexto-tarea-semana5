import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRODUCTOS_INICIALES,
  calcularResumenInventario,
  clasificarStock,
  filtrarProductos,
  ordenarProductos,
  validarProducto,
} from './producto-rules';

test('validarProducto acepta datos válidos y normaliza código y precio', () => {
  const resultado = validarProducto({
    codigo: ' prd-2050 ',
    nombre: '  Monitor Curvo 34"  ',
    categoria: 'Electrónica',
    precio: '459.996',
    stock: '8',
    descripcion: 'Monitor QHD ultrawide',
  });

  assert.equal(resultado.valido, true);
  assert.deepEqual(resultado.errores, []);
  assert.deepEqual(resultado.normalizado, {
    codigo: 'PRD-2050',
    nombre: 'Monitor Curvo 34"',
    categoria: 'Electrónica',
    precio: 460,
    stock: 8,
    descripcion: 'Monitor QHD ultrawide',
  });
});

test('validarProducto rechaza campos vacíos, precio <= 0 y stock decimal o negativo', () => {
  const resultado = validarProducto({
    codigo: 'A',
    nombre: '',
    categoria: '',
    precio: 0,
    stock: -3.5,
    descripcion: 'ok',
  });

  assert.equal(resultado.valido, false);
  assert.equal(resultado.errores.length, 5);
});

test('filtrarProductos filtra por texto y categoría correctamente', () => {
  const soloPerifericos = filtrarProductos(PRODUCTOS_INICIALES, '', 'Periféricos');
  assert.equal(soloPerifericos.length, 2);

  const busquedaTeclado = filtrarProductos(PRODUCTOS_INICIALES, 'keychron', 'Todas');
  assert.equal(busquedaTeclado.length, 1);
  assert.equal(busquedaTeclado[0]?.codigo, 'PRD-1001');

  const combinadoVacio = filtrarProductos(PRODUCTOS_INICIALES, 'keychron', 'Audio');
  assert.equal(combinadoVacio.length, 0);
});

test('ordenarProductos ordena por precio ascendente y descendente sin mutar el arreglo', () => {
  const asc = ordenarProductos(PRODUCTOS_INICIALES, 'precio', 'asc');
  const desc = ordenarProductos(PRODUCTOS_INICIALES, 'precio', 'desc');

  assert.equal(asc[0]?.codigo, 'PRD-1006');
  assert.equal(desc[0]?.codigo, 'PRD-1002');
  assert.equal(PRODUCTOS_INICIALES[0]?.codigo, 'PRD-1001');
});

test('calcularResumenInventario calcula totales y alertas de stock bajo con exactitud', () => {
  const resumen = calcularResumenInventario(PRODUCTOS_INICIALES);

  assert.equal(resumen.totalProductos, 6);
  assert.equal(resumen.totalUnidades, 64);
  assert.equal(resumen.stockBajo, 2); // stock 4 y stock 0
  assert.equal(resumen.valorInventario, 12080.2);
});

test('clasificarStock asigna etiquetas correctas según umbral', () => {
  assert.deepEqual(clasificarStock(0), { etiqueta: 'Agotado', nivel: 'error' });
  assert.deepEqual(clasificarStock(5), { etiqueta: 'Stock bajo', nivel: 'warning' });
  assert.deepEqual(clasificarStock(6), { etiqueta: 'Disponible', nivel: 'ok' });
});
