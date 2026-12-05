import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Observable, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';

// Las vistas con formularios implementan esta interfaz para avisar si hay cambios sin guardar
export interface ConCambiosPendientes {
  tieneCambiosPendientes(): boolean;
}

/**
 * CanDeactivate: antes de salir de un formulario con cambios sin guardar, pide confirmación.
 * Evita que el usuario pierda lo que escribió al hacer clic en otro enlace por error.
 */
export const cambiosPendientesGuard: CanDeactivateFn<ConCambiosPendientes> = (componente): Observable<boolean> => {
  // Si la sesión expiró, se deja salir para que la app pueda volver al login
  if (!componente.tieneCambiosPendientes() || !inject(AuthService).estaAutenticado()) {
    return of(true);
  }
  const data: ConfirmDialogData = {
    titulo: 'Cambios sin guardar',
    mensaje: 'Tiene cambios que aún no se han guardado. ¿Desea salir y descartarlos?',
    textoConfirmar: 'Salir sin guardar',
    icono: 'edit_off'
  };
  // Cerrar el diálogo sin elegir (clic fuera o Esc) equivale a quedarse en la página
  return inject(MatDialog).open(ConfirmDialogComponent, { data }).afterClosed().pipe(map((salir) => salir === true));
};
