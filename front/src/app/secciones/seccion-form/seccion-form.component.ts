import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { CarreraDto, SeccionPayload } from '../../core/models/academico.model';
import { TipoSeccion } from '../../core/models/curso.model';
import { ConCambiosPendientes } from '../../core/guards/cambios-pendientes.guard';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { CarrerasService } from '../../carreras/services/carreras.service';
import { SeccionesService } from '../services/secciones.service';

@Component({
  selector: 'app-seccion-form',
  standalone: false,
  template: `
    <div class="pagina">
      <div class="encabezado-pagina">
        <div>
          <a class="volver" routerLink="/secciones"><mat-icon>arrow_back</mat-icon> Volver a secciones</a>
          <h1>{{ idSeccion() ? 'Editar sección' : 'Nueva sección' }}</h1>
          <p class="subtitulo">Una sección regular es un ciclo de una carrera en un periodo; una de refuerzo está fuera de los ciclos.</p>
        </div>
      </div>
      <mat-card class="formulario-card">
        <mat-card-content>
          @if (error()) {
            <div class="aviso aviso-error" role="alert"><mat-icon>error</mat-icon> {{ error() }}</div>
          }
          <form [formGroup]="formulario" (ngSubmit)="guardar()" class="formulario" novalidate>
            <mat-form-field appearance="outline">
              <mat-label>Tipo</mat-label>
              <mat-select formControlName="tipo">
                <mat-option value="REGULAR">Regular (ciclo de una carrera)</mat-option>
                <mat-option value="REFUERZO">Refuerzo (sin créditos)</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Periodo académico</mat-label>
              <input matInput formControlName="periodo" placeholder="2026-II" />
              <mat-hint>Formato 2026-I o 2026-II</mat-hint>
              @if (formulario.controls.periodo.invalid) { <mat-error>Use el formato 2026-I</mat-error> }
            </mat-form-field>
            @if (formulario.controls.tipo.value === 'REGULAR') {
              <mat-form-field appearance="outline">
                <mat-label>Carrera</mat-label>
                <mat-select formControlName="carreraId">
                  @for (c of carreras(); track c.id) {
                    <mat-option [value]="c.id">{{ c.codigo }} · {{ c.nombre }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Ciclo</mat-label>
                <mat-select formControlName="numeroCiclo">
                  @for (n of ciclos; track n) {
                    <mat-option [value]="n">Ciclo {{ n }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            }
            <mat-form-field appearance="outline">
              <mat-label>Nombre de la sección</mat-label>
              <input matInput formControlName="nombre" [placeholder]="sugerencia()" />
              <mat-hint>Sugerido: {{ sugerencia() }}</mat-hint>
              @if (formulario.controls.nombre.invalid) { <mat-error>Nombre obligatorio (máx. 50)</mat-error> }
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Capacidad máxima</mat-label>
              <input matInput type="number" formControlName="capacidadMaxima" min="1" />
              @if (formulario.controls.capacidadMaxima.invalid) { <mat-error>Debe ser mayor a 0</mat-error> }
            </mat-form-field>
            <mat-slide-toggle formControlName="activo" class="toggle">Sección activa</mat-slide-toggle>
            <div class="acciones-formulario ancho-completo">
              <a mat-button routerLink="/secciones">Cancelar</a>
              <button mat-flat-button type="submit" [disabled]="guardando()"><mat-icon>save</mat-icon> Guardar</button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class SeccionFormComponent implements OnInit, ConCambiosPendientes {
  private readonly fb = inject(FormBuilder);

  readonly ciclos = [1, 2, 3, 4, 5, 6, 7, 8];
  readonly formulario = this.fb.group({
    tipo: this.fb.nonNullable.control<TipoSeccion>('REGULAR'),
    periodo: this.fb.nonNullable.control('', [Validators.required, Validators.pattern(/^[0-9]{4}-(I|II|III)$/)]),
    carreraId: this.fb.control<number | null>(null),
    numeroCiclo: this.fb.control<number | null>(null),
    nombre: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(50)]),
    capacidadMaxima: this.fb.nonNullable.control(30, [Validators.required, Validators.min(1)]),
    activo: this.fb.nonNullable.control(true)
  });
  readonly carreras = signal<CarreraDto[]>([]);
  readonly idSeccion = signal<number | null>(null);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly seccionesService: SeccionesService,
    private readonly carrerasService: CarrerasService,
    private readonly notificacion: NotificacionService
  ) {}

  ngOnInit(): void {
    this.carrerasService.listar().subscribe((lista) => this.carreras.set(lista.filter((c) => c.activo)));
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.idSeccion.set(Number(id));
    this.seccionesService.obtener(Number(id)).subscribe((s) =>
      this.formulario.patchValue({ ...s, carreraId: s.carreraId, numeroCiclo: s.numeroCiclo })
    );
  }

  // Ej. "SIS-C3" para el ciclo 3 de la carrera SIS
  sugerencia(): string {
    const { tipo, carreraId, numeroCiclo } = this.formulario.getRawValue();
    if (tipo === 'REFUERZO') return 'REF-MAT';
    const codigo = this.carreras().find((c) => c.id === carreraId)?.codigo ?? 'CAR';
    return `${codigo}-C${numeroCiclo ?? 'N'}`;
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
    const datos: SeccionPayload = this.formulario.getRawValue();
    const id = this.idSeccion();
    const peticion = id ? this.seccionesService.actualizar(id, datos) : this.seccionesService.crear(datos);
    this.guardando.set(true);
    this.error.set(null);
    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: (s) => {
        this.notificacion.exito(`Sección ${s.nombre} (${s.periodo}) guardada`);
        this.formulario.markAsPristine();
        this.router.navigate(['/secciones', s.id]);
      },
      error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo guardar la sección'))
    });
  }
}
