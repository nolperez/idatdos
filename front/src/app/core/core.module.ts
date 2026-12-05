import { NgModule, Optional, SkipSelf } from '@angular/core';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { JwtInterceptor } from './interceptors/jwt.interceptor';
import { ErrorInterceptor } from './interceptors/error.interceptor';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { PaginadorIntl } from './utils/paginador-intl';

/**
 * Módulo central: registra HttpClient y los interceptores una sola vez para toda la app.
 * Los servicios de core usan providedIn: 'root'.
 */
@NgModule({
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
    { provide: MatPaginatorIntl, useClass: PaginadorIntl },
    // Las ayudas y errores de los campos ocupan el espacio que necesiten (sin superponerse)
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { subscriptSizing: 'dynamic' } }
  ]
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() moduloPadre?: CoreModule) {
    if (moduloPadre) {
      throw new Error('CoreModule ya fue cargado. Impórtelo solo en AppModule.');
    }
  }
}
