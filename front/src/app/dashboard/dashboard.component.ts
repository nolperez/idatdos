import { Component, computed } from '@angular/core';
import { Rol } from '../core/models/rol.model';
import { AuthService } from '../core/services/auth.service';

const DESCRIPCIONES: Record<Rol, string> = {
  admin: 'Este es el resumen general de la institución.',
  profesor: 'Revise sus cursos y mantenga al día las calificaciones.',
  estudiante: 'Consulte sus cursos y el avance de sus notas.'
};

// Contenedor del dashboard: saludo común y <router-outlet> donde se carga el panel del rol
@Component({
  selector: 'app-dashboard',
  standalone: false,
  template: `
    <div class="pagina">
      <header class="bienvenida">
        <div>
          <span class="saludo">{{ saludo }}</span>
          <h1>¡Hola, {{ auth.sesion()?.nombre }}!</h1>
          <p>{{ descripcion() }}</p>
        </div>
        <mat-icon class="decoracion">waving_hand</mat-icon>
      </header>
      <router-outlet />
    </div>
  `,
  styles: `
    .bienvenida {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 26px 30px;
      overflow: hidden;
      border-radius: 20px;
      background: var(--app-degradado);
      color: #fff;
    }
    .bienvenida h1 {
      color: #fff;
    }
    .saludo {
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      opacity: 0.85;
    }
    p {
      margin: 6px 0 0;
      opacity: 0.9;
    }
    .decoracion {
      font-size: 72px;
      width: 72px;
      height: 72px;
      opacity: 0.25;
    }
    @media (max-width: 600px) {
      .decoracion {
        display: none;
      }
    }
  `
})
export class DashboardComponent {
  readonly descripcion = computed(() => {
    const rol = this.auth.rol();
    return rol ? DESCRIPCIONES[rol] : '';
  });

  constructor(readonly auth: AuthService) {}

  get saludo(): string {
    const hora = new Date().getHours();
    if (hora < 12) return 'Buenos días';
    return hora < 19 ? 'Buenas tardes' : 'Buenas noches';
  }
}
