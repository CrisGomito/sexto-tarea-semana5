import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import {
  CATEGORIAS_PRODUCTO,
  CampoOrdenProducto,
  DireccionOrden,
  IProducto,
} from '../../interfases/iproducto';
import { Producto } from '../../services/producto';
import {
  calcularResumenInventario,
  clasificarStock,
  filtrarProductos,
  formatearMoneda,
  ordenarProductos,
} from '../../utils/producto-rules';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-productos',
  imports: [RouterLink, ReactiveFormsModule, MatIconModule],
  templateUrl: './productos.html',
})
export class Productos implements OnInit {
  private readonly _productoServicio = inject(Producto);
  private readonly _platformId = inject(PLATFORM_ID);

  readonly categoriasFiltro: readonly string[] = ['Todas', ...CATEGORIAS_PRODUCTO];

  readonly listaProductos = signal<IProducto[]>([]);
  readonly cargando = signal<boolean>(true);
  readonly errorCarga = signal<string | null>(null);
  readonly terminoBusqueda = signal<string>('');
  readonly categoriaActiva = signal<string>('Todas');
  readonly campoOrden = signal<CampoOrdenProducto>('id');
  readonly direccionOrden = signal<DireccionOrden>('desc');

  readonly productoAEliminar = signal<IProducto | null>(null);
  readonly eliminando = signal<boolean>(false);

  readonly controlBusqueda = new FormControl('', { nonNullable: true });

  readonly notificacion = this._productoServicio.notificacion;

  readonly resumen = computed(() =>
    calcularResumenInventario(this.listaProductos()),
  );

  readonly productosVisibles = computed(() => {
    const filtrados = filtrarProductos(
      this.listaProductos(),
      this.terminoBusqueda(),
      this.categoriaActiva(),
    );
    return ordenarProductos(
      filtrados,
      this.campoOrden(),
      this.direccionOrden(),
    );
  });

  readonly hayFiltrosActivos = computed(
    () =>
      this.terminoBusqueda().trim().length > 0 ||
      this.categoriaActiva() !== 'Todas',
  );

  ngOnInit(): void {
    this.controlBusqueda.valueChanges.subscribe((valor) => {
      this.terminoBusqueda.set(valor);
    });

    if (isPlatformBrowser(this._platformId)) {
      this.cargarProductos();
    } else {
      this.cargando.set(false);
    }
  }

  cargarProductos(): void {
    this.cargando.set(true);
    this.errorCarga.set(null);

    this._productoServicio.todos().subscribe({
      next: (datos) => {
        this.listaProductos.set(Array.isArray(datos) ? datos : []);
        this.cargando.set(false);
      },
      error: () => {
        this.errorCarga.set(
          'No se pudieron obtener los registros desde la API. Verifica que el servidor backend esté activo.',
        );
        this.cargando.set(false);
      },
    });
  }

  seleccionarCategoria(categoria: string): void {
    this.categoriaActiva.set(categoria);
  }

  limpiarFiltros(): void {
    this.controlBusqueda.setValue('');
    this.terminoBusqueda.set('');
    this.categoriaActiva.set('Todas');
  }

  alternarOrden(campo: CampoOrdenProducto): void {
    if (this.campoOrden() === campo) {
      this.direccionOrden.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.campoOrden.set(campo);
      this.direccionOrden.set('asc');
    }
  }

  solicitarEliminacion(producto: IProducto): void {
    this.productoAEliminar.set(producto);
  }

  cancelarEliminacion(): void {
    if (!this.eliminando()) {
      this.productoAEliminar.set(null);
    }
  }

  confirmarEliminacion(): void {
    const objetivo = this.productoAEliminar();
    if (!objetivo || !objetivo.id || this.eliminando()) {
      return;
    }

    this.eliminando.set(true);
    this._productoServicio.eliminar(objetivo.id).subscribe({
      next: (respuesta) => {
        this.eliminando.set(false);
        this.productoAEliminar.set(null);
        if (respuesta.estado) {
          this.listaProductos.update((lista) =>
            lista.filter((item) => item.id !== objetivo.id),
          );
          this._productoServicio.mostrarNotificacion(
            'exito',
            `Se eliminó "${objetivo.nombre}" correctamente.`,
          );
        } else {
          this._productoServicio.mostrarNotificacion(
            'error',
            respuesta.mensaje ?? 'No se pudo eliminar el producto.',
          );
        }
      },
      error: () => {
        this.eliminando.set(false);
        this.productoAEliminar.set(null);
        this._productoServicio.mostrarNotificacion(
          'error',
          'Ocurrió un error al intentar eliminar el producto.',
        );
      },
    });
  }

  cerrarNotificacion(): void {
    this._productoServicio.limpiarNotificacion();
  }

  formatearPrecio(valor: number): string {
    return formatearMoneda(valor);
  }

  estadoStock(stock: number) {
    return clasificarStock(stock);
  }
}
