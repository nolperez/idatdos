import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';
import { NotificacionService } from '../services/notificacion.service';
import { obtenerMensajeError } from '../utils/error.util';

/**
 * Manejo global de errores HTTP:
 *  - 401: token vencido o inválido -> se limpia la sesión y se vuelve al login.
 *  - 403: el rol no tiene permiso para la operación.
 *  - 0 / 5xx: la API no responde o falló.
 * Los errores de validación (400, 404, 409) los muestra cada vista con el mensaje de la API.
 */
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private readonly urlLogin = `${environment.apiUrl}/auth/login`;
  private readonly urlRegistro = `${environment.apiUrl}/auth/registro`;

  constructor(
    private readonly auth: AuthService,
    private readonly notificacion: NotificacionService
  ) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && req.url.startsWith(environment.apiUrl)) {
          this.manejar(error, req.url);
        }
        return throwError(() => error);
      })
    );
  }

  private manejar(error: HttpErrorResponse, url: string): void {
    // El 401 del login significa credenciales incorrectas: lo muestra el formulario
    if (error.status === 401 && url !== this.urlLogin && url !== this.urlRegistro) {
      this.notificacion.error(`${obtenerMensajeError(error, 'Sesión no válida')}. Inicie sesión nuevamente.`);
      this.auth.logout('expirado');
    } else if (error.status === 403 && url !== this.urlLogin) {
      this.notificacion.error(obtenerMensajeError(error, 'Acceso denegado'));
    } else if (error.status === 0) {
      this.notificacion.error('No se pudo conectar con la API. Verifique que esté en ejecución.');
    } else if (error.status >= 500) {
      this.notificacion.error('Error en el servidor. Intente nuevamente más tarde.');
    }
  }
}
