import { Component, Input } from '@angular/core';

export type ColorEstadistica = 'azul' | 'verde' | 'naranja' | 'morado';

// Indicador del dashboard: icono, valor grande y descripción
@Component({
  selector: 'app-tarjeta-estadistica',
  standalone: false,
  template: `
    <mat-card class="estadistica">
      <span class="icono" [class]="'icono ' + color"><mat-icon>{{ icono }}</mat-icon></span>
      <div class="textos">
        <span class="valor">{{ valor }}</span>
        <span class="etiqueta">{{ etiqueta }}</span>
        @if (detalle) {
          <small>{{ detalle }}</small>
        }
      </div>
    </mat-card>
  `,
  styles: `
    .estadistica {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 16px;
      height: 100%;
      padding: 18px;
    }
    .icono {
      display: grid;
      place-items: center;
      width: 52px;
      height: 52px;
      flex-shrink: 0;
      border-radius: 14px;
    }
    .azul { background: var(--fondo-azul); color: var(--azul); }
    .verde { background: var(--fondo-verde); color: var(--verde); }
    .naranja { background: var(--fondo-naranja); color: var(--naranja); }
    .morado { background: var(--fondo-morado); color: var(--morado); }
    .textos {
      display: flex;
      flex-direction: column;
      line-height: 1.25;
    }
    .valor {
      font-family: Poppins, sans-serif;
      font-size: 28px;
      font-weight: 600;
      color: #1b2430;
    }
    .etiqueta {
      font-weight: 500;
      color: var(--app-texto-suave);
    }
    small {
      margin-top: 2px;
      color: var(--app-texto-suave);
    }
    @media (max-width: 600px) {
      .estadistica {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
        padding: 14px;
      }
      .icono {
        width: 40px;
        height: 40px;
      }
      .valor {
        font-size: 22px;
      }
    }
  `
})
export class TarjetaEstadisticaComponent {
  @Input({ required: true }) icono = '';
  @Input({ required: true }) valor: string | number = '';
  @Input({ required: true }) etiqueta = '';
  @Input() detalle = '';
  @Input() color: ColorEstadistica = 'azul';
}
