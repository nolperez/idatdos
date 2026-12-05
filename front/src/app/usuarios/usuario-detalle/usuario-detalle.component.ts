import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { switchMap } from 'rxjs';
import { Usuario } from '../../core/models/usuario.model';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { UsuariosService } from '../services/usuarios.service';

// Ruta parametrizada /usuarios/:id
@Component({
  selector: 'app-usuario-detalle',
  standalone: false,
  template: `
    <div class="pagina">
      <div>
        <a class="volver" routerLink="/usuarios"><mat-icon>arrow_back</mat-icon> Volver a usuarios</a>
      </div>

      @if (error()) {
        <mat-card>
          <app-estado-vacio icono="error" titulo="No se pudo mostrar el usuario" [mensaje]="error()!">
            <a mat-stroked-button routerLink="/usuarios">Ir a usuarios</a>
          </app-estado-vacio>
        </mat-card>
      } @else if (usuario(); as usuario) {
        <mat-card class="perfil-usuario">
          <div class="portada">
            <div class="identidad">
              <app-avatar [nombre]="usuario.nombreCompleto" [tamano]="72" />
              <div>
                <h1>{{ usuario.nombreCompleto }}</h1>
                <p>{{ usuario.email }}</p>
              </div>
            </div>
            <span class="chip-rol" [class]="'rol-' + usuario.rol">{{ usuario.rolEtiqueta }}</span>
          </div>
          <mat-card-content>
            <div class="mosaicos">
              <div class="mosaico">
                <mat-icon>badge</mat-icon>
                <div><small>DNI</small><strong>{{ usuario.dni }}</strong></div>
              </div>
              <div class="mosaico">
                <mat-icon>event</mat-icon>
                <div><small>Registrado el</small><strong>{{ usuario.fechaCreacion | date: 'dd/MM/yyyy' }}</strong></div>
              </div>
              @if (usuario.docente; as d) {
                <div class="mosaico">
                  <mat-icon>co_present</mat-icon>
                  <div><small>Especialidad · grado</small><strong>{{ d.especialidad ?? '—' }} · {{ d.gradoAcademico ?? '—' }}</strong></div>
                </div>
                <div class="mosaico">
                  <mat-icon>call</mat-icon>
                  <div><small>Teléfono</small><strong>{{ d.telefono ?? '—' }}</strong></div>
                </div>
              }
              @if (usuario.alumno; as a) {
                <div class="mosaico">
                  <mat-icon>school</mat-icon>
                  <div><small>Carrera</small><strong>{{ a.carreraNombre }}</strong></div>
                </div>
                <div class="mosaico">
                  <mat-icon>family_restroom</mat-icon>
                  <div><small>DNI del apoderado · teléfono</small><strong>{{ a.dniApoderado ?? '—' }} · {{ a.telefono ?? '—' }}</strong></div>
                </div>
                <div class="mosaico">
                  <mat-icon>cake</mat-icon>
                  <div><small>Fecha de nacimiento</small><strong>{{ a.fechaNacimiento ? (a.fechaNacimiento | date: 'dd/MM/yyyy') : '—' }}</strong></div>
                </div>
              }
              <div class="mosaico">
                <mat-icon>manage_accounts</mat-icon>
                <div><small>Rol</small><strong>{{ usuario.rolEtiqueta }}</strong></div>
              </div>
              <div class="mosaico">
                <mat-icon>{{ usuario.activo ? 'check_circle' : 'block' }}</mat-icon>
                <div>
                  <small>Estado</small>
                  <strong class="punto-estado" [class.activo]="usuario.activo">{{ usuario.activo ? 'Activo' : 'Inactivo' }}</strong>
                </div>
              </div>
            </div>
          </mat-card-content>
          <mat-card-actions align="end">
            <a mat-flat-button [routerLink]="['/usuarios', usuario.id, 'editar']"><mat-icon>edit</mat-icon> Editar</a>
          </mat-card-actions>
        </mat-card>
      } @else {
        <mat-progress-bar mode="indeterminate" />
      }
    </div>
  `,
  styles: `
    .identidad {
      display: flex;
      align-items: center;
      gap: 18px;
    }
    .identidad h1 {
      margin: 0;
    }
    .identidad app-avatar {
      border: 3px solid rgba(255, 255, 255, 0.6);
      border-radius: 50%;
    }
  `
})
export class UsuarioDetalleComponent implements OnInit {
  readonly usuario = signal<Usuario | null>(null);
  readonly error = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly usuariosService: UsuariosService
  ) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(switchMap((params) => this.usuariosService.obtener(Number(params.get('id')))))
      .subscribe({
        next: (usuario) => this.usuario.set(usuario),
        error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo cargar el usuario'))
      });
  }
}
