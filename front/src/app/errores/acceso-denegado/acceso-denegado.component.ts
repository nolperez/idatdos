import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ROL_ETIQUETAS } from '../../core/models/rol.model';
import { AuthService } from '../../core/services/auth.service';

// Vista a la que redirige el RoleGuard cuando el rol no puede entrar a una ruta
@Component({
  selector: 'app-acceso-denegado',
  standalone: false,
  template: `
    <div class="pagina-mensaje">
      <span class="icono-circulo peligro"><mat-icon>lock</mat-icon></span>
      <span class="chip-rol" [class]="'rol-' + auth.rol()">{{ rol }}</span>
      <h1>Acceso denegado</h1>
      <p>
        Su perfil no tiene permiso para ingresar
        @if (ruta) { a <code>{{ ruta }}</code> }.
        Si cree que es un error, comuníquese con el administrador.
      </p>
      <a mat-flat-button [routerLink]="auth.rutaInicial()"><mat-icon>home</mat-icon> Volver a mi inicio</a>
    </div>
  `
})
export class AccesoDenegadoComponent {
  readonly ruta: string | null;
  readonly rol: string;

  constructor(readonly auth: AuthService, route: ActivatedRoute) {
    this.ruta = route.snapshot.queryParamMap.get('ruta');
    const rol = auth.rol();
    this.rol = rol ? ROL_ETIQUETAS[rol] : '';
  }
}
