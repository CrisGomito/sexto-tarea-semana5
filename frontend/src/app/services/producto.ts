import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { IProducto, IRespuestaApi } from '../interfases/iproducto';

export interface INotificacion {
  tipo: 'exito' | 'error';
  texto: string;
}

@Injectable({
  providedIn: 'root',
})
export class Producto {
  private readonly _http = inject(HttpClient);

  readonly ruta: string = 'http://localhost:8000/api.php';

  readonly notificacion = signal<INotificacion | null>(null);

  mostrarNotificacion(tipo: 'exito' | 'error', texto: string): void {
    this.notificacion.set({ tipo, texto });
  }

  limpiarNotificacion(): void {
    this.notificacion.set(null);
  }

  todos(): Observable<IProducto[]> {
    return this._http.get<IProducto[]>(this.ruta);
  }

  uno(id: number): Observable<IProducto> {
    return this._http.get<IProducto>(
      `${this.ruta}?id=${encodeURIComponent(String(id))}`,
    );
  }

  insertar(producto: IProducto): Observable<IRespuestaApi> {
    return this._http.post<IRespuestaApi>(this.ruta, producto);
  }

  editar(producto: IProducto): Observable<IRespuestaApi> {
    const id = producto.id ?? 0;
    return this._http.put<IRespuestaApi>(
      `${this.ruta}?id=${encodeURIComponent(String(id))}`,
      producto,
    );
  }

  eliminar(id: number): Observable<IRespuestaApi> {
    return this._http.delete<IRespuestaApi>(
      `${this.ruta}?id=${encodeURIComponent(String(id))}`,
    );
  }
}
