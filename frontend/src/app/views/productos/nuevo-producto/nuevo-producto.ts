import { HttpErrorResponse } from '@angular/common/http';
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
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  CATEGORIAS_PRODUCTO,
  IProducto,
} from '../../../interfases/iproducto';
import { Producto } from '../../../services/producto';
import {
  clasificarStock,
  formatearMoneda,
} from '../../../utils/producto-rules';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-nuevo-producto',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule],
  templateUrl: './nuevo-producto.html',
})
export class NuevoProducto implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _productoServicio = inject(Producto);
  private readonly _router = inject(Router);
  private readonly _rutaActiva = inject(ActivatedRoute);
  private readonly _platformId = inject(PLATFORM_ID);

  readonly categorias = CATEGORIAS_PRODUCTO;

  readonly idProducto = signal<number>(0);
  readonly esEdicion = computed(() => this.idProducto() > 0);
  readonly cargandoRegistro = signal<boolean>(false);
  readonly guardando = signal<boolean>(false);
  readonly errorFormulario = signal<string | null>(null);

  readonly vistaPrevia = signal({
    codigo: '',
    nombre: '',
    categoria: CATEGORIAS_PRODUCTO[0] as string,
    precio: 0,
    stock: 0,
    descripcion: '',
  });

  readonly frmProductos = this._fb.nonNullable.group({
    codigo: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(30),
      ],
    ],
    nombre: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(120),
      ],
    ],
    categoria: [CATEGORIAS_PRODUCTO[0] as string, [Validators.required]],
    precio: [
      null as number | null,
      [Validators.required, Validators.min(0.01)],
    ],
    stock: [
      null as number | null,
      [
        Validators.required,
        Validators.min(0),
        Validators.pattern(/^\d+$/),
      ],
    ],
    descripcion: ['', [Validators.maxLength(300)]],
  });

  readonly valorTotalVistaPrevia = computed(() => {
    const pv = this.vistaPrevia();
    const precio = Number.isFinite(pv.precio) && pv.precio > 0 ? pv.precio : 0;
    const stock = Number.isFinite(pv.stock) && pv.stock > 0 ? pv.stock : 0;
    return formatearMoneda(precio * stock);
  });

  readonly estadoStockVistaPrevia = computed(() =>
    clasificarStock(this.vistaPrevia().stock),
  );

  ngOnInit(): void {
    this.frmProductos.valueChanges.subscribe((valores) => {
      this.vistaPrevia.set({
        codigo: (valores.codigo ?? '').trim().toUpperCase(),
        nombre: (valores.nombre ?? '').trim(),
        categoria: valores.categoria ?? CATEGORIAS_PRODUCTO[0],
        precio: Number(valores.precio ?? 0),
        stock: Number(valores.stock ?? 0),
        descripcion: (valores.descripcion ?? '').trim(),
      });
    });

    const idParam = Number(this._rutaActiva.snapshot.paramMap.get('id') ?? 0);
    if (idParam > 0) {
      this.idProducto.set(idParam);
      if (isPlatformBrowser(this._platformId)) {
        this.cargarProducto(idParam);
      }
    }
  }

  private cargarProducto(id: number): void {
    this.cargandoRegistro.set(true);
    this.errorFormulario.set(null);

    this._productoServicio.uno(id).subscribe({
      next: (producto) => {
        if (producto) {
          this.frmProductos.patchValue({
            codigo: producto.codigo,
            nombre: producto.nombre,
            categoria: producto.categoria,
            precio: producto.precio,
            stock: producto.stock,
            descripcion: producto.descripcion ?? '',
          });
        }
        this.cargandoRegistro.set(false);
      },
      error: () => {
        this.errorFormulario.set(
          'No se pudo cargar la información del producto solicitado.',
        );
        this.cargandoRegistro.set(false);
      },
    });
  }

  mostrarErrorCampo(campo: keyof typeof this.frmProductos.controls): boolean {
    const control = this.frmProductos.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  grabar(): void {
    this.errorFormulario.set(null);

    if (this.frmProductos.invalid) {
      this.frmProductos.markAllAsTouched();
      return;
    }

    const valores = this.frmProductos.getRawValue();
    const producto: IProducto = {
      id: this.esEdicion() ? this.idProducto() : undefined,
      codigo: valores.codigo.trim().toUpperCase(),
      nombre: valores.nombre.trim(),
      categoria: valores.categoria.trim(),
      precio: Number(valores.precio),
      stock: Number(valores.stock),
      descripcion: valores.descripcion.trim(),
    };

    this.guardando.set(true);

    const solicitud = this.esEdicion()
      ? this._productoServicio.editar(producto)
      : this._productoServicio.insertar(producto);

    solicitud.subscribe({
      next: (respuesta) => {
        this.guardando.set(false);
        if (respuesta.estado) {
          this._productoServicio.mostrarNotificacion(
            'exito',
            this.esEdicion()
              ? `Producto "${producto.nombre}" actualizado correctamente.`
              : `Producto "${producto.nombre}" registrado correctamente.`,
          );
          this.frmProductos.reset();
          this._router.navigate(['/']);
        } else {
          this.errorFormulario.set(
            respuesta.mensaje ?? 'No se pudo guardar el registro.',
          );
        }
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        const mensajeBackend =
          typeof err.error?.mensaje === 'string'
            ? err.error.mensaje
            : 'Ocurrió un error al comunicarse con el servidor al guardar el producto.';
        this.errorFormulario.set(mensajeBackend);
      },
    });
  }

  formatearPrecio(monto: number): string {
    return formatearMoneda(Number.isFinite(monto) && monto > 0 ? monto : 0);
  }
}
