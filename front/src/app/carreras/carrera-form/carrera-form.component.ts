import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ConCambiosPendientes } from '../../core/guards/cambios-pendientes.guard';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { CarrerasService } from '../services/carreras.service';

@Component({
  selector: 'app-carrera-form',
  standalone: false,
  template: `
    <div class="pagina">
      <div class="encabezado-pagina">
        <div>
          <a class="volver" routerLink="/carreras"><mat-icon>arrow_back</mat-icon> Volver a carreras</a>
          <h1>{{ idCarrera() ? 'Editar carrera' : 'Nueva carrera' }}</h1>
        </div>
      </div>
      <mat-card class="formulario-card">
        <mat-card-content>
          @if (error()) {
            <div class="aviso aviso-error" role="alert"><mat-icon>error</mat-icon> {{ error() }}</div>
          }
          <form [formGroup]="formulario" (ngSubmit)="guardar()" class="formulario" novalidate>
            <mat-form-field appearance="outline">
              <mat-label>Código</mat-label>
              <input matInput formControlName="codigo" placeholder="Ej. SIS" />
              <mat-hint>Prefijo de sus secciones y cursos</mat-hint>
              @if (formulario.controls.codigo.invalid) { <mat-error>Código obligatorio (máx. 10)</mat-error> }
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Nombre</mat-label>
              <input matInput formControlName="nombre" />
              @if (formulario.controls.nombre.invalid) { <mat-error>Nombre obligatorio</mat-error> }
            </mat-form-field>
            <mat-form-field appearance="outline" class="ancho-completo">
              <mat-label>Descripción</mat-label>
              <textarea matInput formControlName="descripcion" rows="3"></textarea>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Créditos requeridos para el título</mat-label>
              <input matInput type="number" formControlName="creditosRequeridos" min="1" />
              @if (formulario.controls.creditosRequeridos.invalid) { <mat-error>Debe ser mayor a 0</mat-error> }
            </mat-form-field>
            <mat-slide-toggle formControlName="activo" class="toggle">Carrera activa</mat-slide-toggle>
            <div class="acciones-formulario ancho-completo">
              <a mat-button routerLink="/carreras">Cancelar</a>
              <button mat-flat-button type="submit" [disabled]="guardando()"><mat-icon>save</mat-icon> Guardar</button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class CarreraFormComponent implements OnInit, ConCambiosPendientes {
  private readonly fb = inject(FormBuilder);

  readonly formulario = this.fb.nonNullable.group({
    codigo: ['', [Validators.required, Validators.maxLength(10)]],
    nombre: ['', [Validators.required, Validators.maxLength(150)]],
    descripcion: [''],
    creditosRequeridos: [160, [Validators.required, Validators.min(1)]],
    activo: [true]
  });
  readonly idCarrera = signal<number | null>(null);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly carrerasService: CarrerasService,
    private readonly notificacion: NotificacionService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.idCarrera.set(Number(id));
    this.carrerasService.obtener(Number(id)).subscribe((c) => this.formulario.patchValue({ ...c, descripcion: c.descripcion ?? '' }));
  }

  tieneCambiosPendientes(): boolean {
    return this.formulario.dirty;
  }

  guardar(): void {
    // Evita un segundo envío mientras la petición sigue en curso
    if (this.guardando()) return;
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const datos = this.formulario.getRawValue();
    const id = this.idCarrera();
    const peticion = id ? this.carrerasService.actualizar(id, { ...datos, descripcion: datos.descripcion || null })
      : this.carrerasService.crear({ ...datos, descripcion: datos.descripcion || null });
    this.guardando.set(true);
    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: (c) => {
        this.notificacion.exito(`Carrera "${c.nombre}" guardada`);
        this.formulario.markAsPristine();
        this.router.navigate(['/carreras']);
      },
      error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo guardar la carrera'))
    });
  }
}
