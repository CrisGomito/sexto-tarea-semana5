import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./views/productos/productos').then((m) => m.Productos),
    pathMatch: 'full',
  },
  {
    path: 'productos',
    redirectTo: '',
    pathMatch: 'full',
  },
  {
    path: 'nuevo-producto',
    loadComponent: () =>
      import('./views/productos/nuevo-producto/nuevo-producto').then(
        (m) => m.NuevoProducto,
      ),
  },
  {
    path: 'editar-producto/:id',
    loadComponent: () =>
      import('./views/productos/nuevo-producto/nuevo-producto').then(
        (m) => m.NuevoProducto,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
