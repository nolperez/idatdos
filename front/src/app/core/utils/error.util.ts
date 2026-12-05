import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models/api-error.model';

// Extrae un mensaje legible de un error HTTP devuelto por la API
export function obtenerMensajeError(error: unknown, porDefecto = 'Ocurrió un error inesperado'): string {
  if (error instanceof HttpErrorResponse) {
    const cuerpo = error.error as Partial<ApiError> | null;
    if (cuerpo?.mensaje) {
      return cuerpo.mensaje;
    }
    if (error.status === 0) {
      return 'No se pudo conectar con la API';
    }
  }
  return porDefecto;
}
