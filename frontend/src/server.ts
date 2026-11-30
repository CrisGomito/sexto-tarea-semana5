import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { IProducto } from './app/interfases/iproducto';
import { PRODUCTOS_INICIALES, validarProducto } from './app/utils/producto-rules';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json());

// Almacén en memoria para vista previa integrada (replica el contrato exacto de backend/api.php)
let productosStore: IProducto[] = PRODUCTOS_INICIALES.map((item) => ({ ...item }));
let siguienteId =
  productosStore.reduce((max, item) => Math.max(max, item.id ?? 0), 0) + 1;

function fechaActualSql(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

app.get('/api/productos', (req, res) => {
  const idQuery = Number(req.query['id'] ?? 0);
  if (Number.isInteger(idQuery) && idQuery > 0) {
    const encontrado = productosStore.find((p) => p.id === idQuery);
    if (!encontrado) {
      res.status(404).json({ estado: false, mensaje: 'Producto no encontrado' });
      return;
    }
    res.json(encontrado);
    return;
  }

  const ordenados = [...productosStore].sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
  res.json(ordenados);
});

app.get('/api/productos/:id', (req, res) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ estado: false, mensaje: 'ID de producto no válido' });
    return;
  }

  const encontrado = productosStore.find((p) => p.id === id);
  if (!encontrado) {
    res.status(404).json({ estado: false, mensaje: 'Producto no encontrado' });
    return;
  }

  res.json(encontrado);
});

app.post('/api/productos', (req, res) => {
  const validacion = validarProducto(req.body);
  if (!validacion.valido || !validacion.normalizado) {
    res.status(400).json({
      estado: false,
      mensaje: validacion.errores.join(' '),
    });
    return;
  }

  const duplicado = productosStore.some(
    (p) => p.codigo.toUpperCase() === validacion.normalizado?.codigo.toUpperCase(),
  );
  if (duplicado) {
    res.status(409).json({
      estado: false,
      mensaje: `Ya existe un producto con el código ${validacion.normalizado.codigo}.`,
    });
    return;
  }

  const nuevo: IProducto = {
    id: siguienteId++,
    ...validacion.normalizado,
    fecha_registro: fechaActualSql(),
  };

  productosStore = [nuevo, ...productosStore];
  res.status(201).json({
    estado: true,
    id: nuevo.id,
    mensaje: 'Producto guardado correctamente',
  });
});

app.put('/api/productos/:id', (req, res) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ estado: false, mensaje: 'ID de producto no válido' });
    return;
  }

  const indice = productosStore.findIndex((p) => p.id === id);
  if (indice === -1) {
    res.status(404).json({ estado: false, mensaje: 'Producto no encontrado' });
    return;
  }

  const validacion = validarProducto(req.body);
  if (!validacion.valido || !validacion.normalizado) {
    res.status(400).json({
      estado: false,
      mensaje: validacion.errores.join(' '),
    });
    return;
  }

  const duplicado = productosStore.some(
    (p) =>
      p.id !== id &&
      p.codigo.toUpperCase() === validacion.normalizado?.codigo.toUpperCase(),
  );
  if (duplicado) {
    res.status(409).json({
      estado: false,
      mensaje: `Ya existe otro producto con el código ${validacion.normalizado.codigo}.`,
    });
    return;
  }

  productosStore[indice] = {
    ...productosStore[indice],
    ...validacion.normalizado,
    id,
  };

  res.json({
    estado: true,
    mensaje: 'Producto actualizado correctamente',
  });
});

app.delete('/api/productos/:id', (req, res) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ estado: false, mensaje: 'ID de producto no válido' });
    return;
  }

  const longitudAnterior = productosStore.length;
  productosStore = productosStore.filter((p) => p.id !== id);

  if (productosStore.length === longitudAnterior) {
    res.status(404).json({ estado: false, mensaje: 'Producto no encontrado' });
    return;
  }

  res.json({
    estado: true,
    mensaje: 'Producto eliminado correctamente',
  });
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
