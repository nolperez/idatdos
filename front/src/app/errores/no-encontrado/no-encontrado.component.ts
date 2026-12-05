import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-no-encontrado',
  standalone: false,
  template: `
    <div class="pagina-mensaje">
      <span class="icono-circulo"><mat-icon>travel_explore</mat-icon></span>
      <span class="chip-codigo">Error 404</span>
      <h1>404 · Página no encontrada</h1>
      <p>La dirección <code>{{ url }}</code> no existe o fue movida. Revise el enlace o vuelva a una sección conocida.</p>
      <div class="acciones-error">
        <button mat-stroked-button (click)="volver()"><mat-icon>arrow_back</mat-icon> Regresar</button>
        <a mat-flat-button [routerLink]="destino">
          <mat-icon>home</mat-icon> {{ auth.estaAutenticado() ? 'Ir a mi inicio' : 'Ir al login' }}
        </a>
      </div>
    </div>
  `,
  styles: `
    .acciones-error {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
      margin-top: 8px;
    }
  `
})
export class NoEncontradoComponent {
  readonly url: string;

  constructor(
    readonly auth: AuthService,
    private readonly location: Location,
    router: Router
  ) {
    this.url = router.url;
  }

  get destino(): string {
    return this.auth.estaAutenticado() ? this.auth.rutaInicial() : '/login';
  }

  volver(): void {
    this.location.back();
  }
}
