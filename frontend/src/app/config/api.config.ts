/**
 * Configuración de la ruta de la API Backend.
 *
 * En tu computador con XAMPP / WAMP / Laragon + Angular (ng serve en puerto 4200):
 * apunta directamente a tu carpeta backend/ en PHP + MySQL (base de datos: sexto).
 * Si colocas la carpeta backend en otra subruta dentro de htdocs, modifica PHP_API_URL.
 */
export const PHP_API_URL = 'http://localhost:8000/api.php';

/**
 * Ruta usada en el entorno de vista previa integrada (Express en src/server.ts).
 */
export const PREVIEW_API_URL = '/api/productos';

export function resolverRutaApi(esNavegador: boolean): string {
  if (!esNavegador) {
    return PREVIEW_API_URL;
  }

  const host = window.location.hostname;
  const port = window.location.port;

  // Al ejecutar localmente con `ng serve` (puerto 4200), se conecta directo a PHP/XAMPP
  if ((host === 'localhost' || host === '127.0.0.1') && port === '4200') {
    return PHP_API_URL;
  }

  return PREVIEW_API_URL;
}
