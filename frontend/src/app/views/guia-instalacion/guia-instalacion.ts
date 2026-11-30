import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { PHP_API_URL } from '../../config/api.config';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-guia-instalacion',
  imports: [RouterLink, MatIconModule],
  templateUrl: './guia-instalacion.html',
})
export class GuiaInstalacion {
  private readonly _platformId = inject(PLATFORM_ID);

  readonly urlPhp = PHP_API_URL;
  readonly copiado = signal<boolean>(false);

  readonly scriptSql = `USE sexto;

CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(120) NOT NULL,
    categoria VARCHAR(60) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    descripcion VARCHAR(300) NOT NULL DEFAULT '',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`;

  copiarSql(): void {
    if (!isPlatformBrowser(this._platformId) || !navigator.clipboard) {
      return;
    }

    navigator.clipboard.writeText(this.scriptSql).then(() => {
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 2500);
    });
  }
}
