import { Component, OnInit, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { SeccionDto } from '../../core/models/academico.model';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { SeccionesService } from '../services/secciones.service';

@Component({
  selector: 'app-seccion-lista',
  standalone: false,
  template: `
    <div class="pagina">
      <div class="encabezado-pagina">
        <div>
          <h1>Secciones</h1>
          <p class="subtitulo">Cada sección es un ciclo de una carrera en un periodo (máximo 5 cursos) o un grupo de refuerzo.</p>
        </div>
        <div class="acciones">
          <a mat-flat-button routerLink="nueva"><mat-icon>add</mat-icon> Nueva sección</a>
        </div>
      </div>

      <mat-card>
        <mat-card-content>
          <div class="barra-herramientas">
            <mat-chip-listbox aria-label="Filtrar por periodo" [value]="periodo()" (change)="periodo.set($event.value ?? 'todos')" hideSingleSelectionIndicator>
              <mat-chip-option value="todos">Todos</mat-chip-option>
              @for (p of periodos(); track p) {
                <mat-chip-option [value]="p">{{ p }}</mat-chip-option>
              }
            </mat-chip-listbox>
          </div>
          @if (cargando()) {
            <mat-progress-bar mode="indeterminate" />
          }
          <div class="tabla-contenedor">
            <table mat-table [dataSource]="filtradas()">
              <ng-container matColumnDef="seccion">
                <th mat-header-cell *matHeaderCellDef>Sección</th>
                <td mat-cell *matCellDef="let s">
                  <div class="celda-principal">
                    <span class="chip-codigo">{{ s.nombre }}</span>
                    <span class="textos">
                      <strong>{{ s.tipo === 'REFUERZO' ? 'Refuerzo' : 'Ciclo ' + s.numeroCiclo }}</strong>
                      <small>{{ s.carreraNombre ?? 'Fuera de los ciclos · sin créditos' }}</small>
                    </span>
                  </div>
                </td>
              </ng-container>
              <ng-container matColumnDef="periodo">
                <th mat-header-cell *matHeaderCellDef>Periodo</th>
                <td mat-cell *matCellDef="let s">{{ s.periodo }}</td>
              </ng-container>
              <ng-container matColumnDef="cursos">
                <th mat-header-cell *matHeaderCellDef>Cursos</th>
                <td mat-cell *matCellDef="let s">{{ s.cursos }}{{ s.tipo === 'REGULAR' ? ' / 5' : '' }}</td>
              </ng-container>
              <ng-container matColumnDef="matriculados">
                <th mat-header-cell *matHeaderCellDef>Matriculados</th>
                <td mat-cell *matCellDef="let s">
                  <div class="cupos">
                    <span>{{ s.matriculados }} / {{ s.capacidadMaxima }}</span>
                    <div class="barra" [class.llena]="s.matriculados >= s.capacidadMaxima">
                      <span [style.width.%]="(s.matriculados / s.capacidadMaxima) * 100"></span>
                    </div>
                  </div>
                </td>
              </ng-container>
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let s"><span class="punto-estado" [class.activo]="s.activo">{{ s.activo ? 'Activa' : 'Inactiva' }}</span></td>
              </ng-container>
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef class="col-acciones">Acciones</th>
                <td mat-cell *matCellDef="let s" class="col-acciones" (click)="$event.stopPropagation()">
                  <a mat-icon-button [routerLink]="[s.id, 'editar']" matTooltip="Editar" aria-label="Editar"><mat-icon>edit</mat-icon></a>
                  @if (s.activo) {
                    <button mat-icon-button (click)="desactivar(s)" matTooltip="Desactivar" aria-label="Desactivar"><mat-icon>block</mat-icon></button>
                  } @else {
                    <button mat-icon-button (click)="reactivar(s)" matTooltip="Reactivar" aria-label="Reactivar"><mat-icon>restore</mat-icon></button>
                  }
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let s; columns: columnas" class="fila-clicable" [class.fila-inactiva]="!s.activo" (click)="abrir(s)"></tr>
            </table>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class SeccionListaComponent implements OnInit {
  readonly columnas = ['seccion', 'periodo', 'cursos', 'matriculados', 'estado', 'acciones'];
  readonly secciones = signal<SeccionDto[]>([]);
  readonly cargando = signal(false);
  readonly periodo = signal<string>('todos');
  readonly periodos = computed(() => [...new Set(this.secciones().map((s) => s.periodo))]);
  readonly filtradas = computed(() =>
    this.periodo() === 'todos' ? this.secciones() : this.secciones().filter((s) => s.periodo === this.periodo())
  );

  constructor(
    private readonly seccionesService: SeccionesService,
    private readonly notificacion: NotificacionService,
    private readonly dialog: MatDialog,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.seccionesService.listar().pipe(finalize(() => this.cargando.set(false))).subscribe((lista) => this.secciones.set(lista));
  }

  abrir(seccion: SeccionDto): void {
    this.router.navigate(['/secciones', seccion.id]);
  }

  desactivar(seccion: SeccionDto): void {
    const data: ConfirmDialogData = {
      titulo: 'Desactivar sección',
      mensaje: `La sección ${seccion.nombre} (${seccion.periodo}) y sus cursos dejarán de verse para docentes y alumnos.`,
      textoConfirmar: 'Desactivar',
      icono: 'block'
    };
    this.dialog.open(ConfirmDialogComponent, { data }).afterClosed().subscribe((ok: boolean) => {
      if (!ok) return;
      this.seccionesService.eliminar(seccion.id).subscribe({
        next: () => {
          this.notificacion.exito('Sección desactivada');
          this.cargar();
        },
        error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo desactivar'))
      });
    });
  }

  reactivar(seccion: SeccionDto): void {
    this.seccionesService.reactivar(seccion.id).subscribe(() => {
      this.notificacion.exito('Sección reactivada');
      this.cargar();
    });
  }
}
