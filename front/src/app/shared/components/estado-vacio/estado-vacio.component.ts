import { Component, Input } from '@angular/core';

// Mensaje amigable cuando una lista no tiene datos; el contenido proyectado sirve para una acción
@Component({
  selector: 'app-estado-vacio',
  standalone: false,
  template: `
    <div class="vacio">
      <span class="icono"><mat-icon>{{ icono }}</mat-icon></span>
      <h3>{{ titulo }}</h3>
      @if (mensaje) {
        <p>{{ mensaje }}</p>
      }
      <ng-content />
    </div>
  `,
  styles: `
    .vacio {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 36px 16px;
      text-align: center;
    }
    .icono {
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      margin-bottom: 6px;
      border-radius: 50%;
      background: var(--fondo-azul);
      color: var(--azul);
    }
    .icono mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }
    p {
      margin: 0 0 8px;
      max-width: 380px;
      color: var(--app-texto-suave);
    }
  `
})
export class EstadoVacioComponent {
  @Input() icono = 'inbox';
  @Input({ required: true }) titulo = '';
  @Input() mensaje = '';
}
