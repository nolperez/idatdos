import { Component, OnInit, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { CarreraDto } from '../../core/models/academico.model';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { CarrerasService } from '../services/carreras.service';

@Component({
  selector: 'app-carrera-lista',
  standalone: false,
  template: `
    <div class="pagina">
      <div class="encabezado-pagina">
        <div>
          <h1>Carreras</h1>
          <p class="subtitulo">Cada carrera tiene 8 ciclos. Los créditos requeridos definen cuándo el alumno puede titularse.</p>
        </div>
        <div class="acciones">
          <a mat-flat-button routerLink="nueva"><mat-icon>add</mat-icon> Nueva carrera</a>
        </div>
      </div>

      <mat-card>
        <mat-card-content>
          @if (cargando()) {
            <mat-progress-bar mode="indeterminate" />
          }
          <div class="tabla-contenedor">
            <table mat-table [dataSource]="carreras()">
              <ng-container matColumnDef="carrera">
                <th mat-header-cell *matHeaderCellDef>Carrera</th>
                <td mat-cell *matCellDef="let c">
                  <div class="celda-principal">
                    <span class="chip-codigo">{{ c.codigo }}</span>
                    <span class="textos"><strong>{{ c.nombre }}</strong><small>{{ c.descripcion ?? 'Sin descripción' }}</small></span>
                  </div>
                </td>
              </ng-container>
              <ng-container matColumnDef="creditos">
                <th mat-header-cell *matHeaderCellDef>Créditos para el título</th>
                <td mat-cell *matCellDef="let c">{{ c.creditosRequeridos }}</td>
              </ng-container>
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let c"><span class="punto-estado" [class.activo]="c.activo">{{ c.activo ? 'Activa' : 'Inactiva' }}</span></td>
              </ng-container>
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef class="col-acciones">Acciones</th>
                <td mat-cell *matCellDef="let c" class="col-acciones">
                  <a mat-icon-button [routerLink]="[c.id, 'editar']" matTooltip="Editar" aria-label="Editar"><mat-icon>edit</mat-icon></a>
                  @if (c.activo) {
                    <button mat-icon-button (click)="desactivar(c)" matTooltip="Desactivar" aria-label="Desactivar"><mat-icon>block</mat-icon></button>
                  } @else {
                    <button mat-icon-button (click)="reactivar(c)" matTooltip="Reactivar" aria-label="Reactivar"><mat-icon>restore</mat-icon></button>
                  }
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let c; columns: columnas" [class.fila-inactiva]="!c.activo"></tr>
            </table>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class CarreraListaComponent implements OnInit {
  readonly columnas = ['carrera', 'creditos', 'estado', 'acciones'];
  readonly carreras = signal<CarreraDto[]>([]);
  readonly cargando = signal(false);

  constructor(
    private readonly carrerasService: CarrerasService,
    private readonly notificacion: NotificacionService,
    private readonly dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.carrerasService.listar().pipe(finalize(() => this.cargando.set(false))).subscribe((lista) => this.carreras.set(lista));
  }

  desactivar(carrera: CarreraDto): void {
    const data: ConfirmDialogData = {
      titulo: 'Desactivar carrera',
      mensaje: `"${carrera.nombre}" dejará de estar disponible para nuevas secciones y alumnos. Podrá reactivarla luego.`,
      textoConfirmar: 'Desactivar',
      icono: 'block'
    };
    this.dialog.open(ConfirmDialogComponent, { data }).afterClosed().subscribe((ok: boolean) => {
      if (!ok) return;
      this.carrerasService.eliminar(carrera.id).subscribe({
        next: () => {
          this.notificacion.exito('Carrera desactivada');
          this.cargar();
        },
        error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo desactivar'))
      });
    });
  }

  reactivar(carrera: CarreraDto): void {
    this.carrerasService.reactivar(carrera.id).subscribe(() => {
      this.notificacion.exito('Carrera reactivada');
      this.cargar();
    });
  }
}
