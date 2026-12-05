import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

export interface ConfirmDialogData {
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  icono?: string;
}

// Diálogo reutilizable para confirmar acciones destructivas (eliminar, retirar, descartar cambios)
@Component({
  selector: 'app-confirm-dialog',
  standalone: false,
  template: `
    <div class="contenido">
      <span class="icono"><mat-icon>{{ data.icono ?? 'warning' }}</mat-icon></span>
      <h2 mat-dialog-title>{{ data.titulo }}</h2>
      <mat-dialog-content>{{ data.mensaje }}</mat-dialog-content>
    </div>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false">Cancelar</button>
      <button mat-flat-button class="boton-peligro" [mat-dialog-close]="true">
        {{ data.textoConfirmar ?? 'Eliminar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .contenido {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-top: 24px;
      text-align: center;
    }
    .icono {
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--fondo-error);
      color: var(--color-error);
    }
    h2 {
      padding-bottom: 4px;
    }
    .boton-peligro {
      background: var(--color-error);
      color: #fff;
    }
  `
})
export class ConfirmDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) readonly data: ConfirmDialogData) {}
}
