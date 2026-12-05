import { Component, OnInit, computed, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { finalize, forkJoin } from 'rxjs';
import { MatriculaDto, OpcionDto, SeccionDto, TIPO_MATRICULA_ETIQUETAS, TipoMatricula } from '../../core/models/academico.model';
import { Curso } from '../../core/models/curso.model';
import { CatalogoService } from '../../core/services/catalogo.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { CursosService } from '../../cursos/services/cursos.service';
import { SeccionesService } from '../services/secciones.service';

/** Ruta parametrizada /secciones/:id: cursos de la sección y matrícula de alumnos. */
@Component({
  selector: 'app-seccion-detalle',
  standalone: false,
  templateUrl: './seccion-detalle.component.html'
})
export class SeccionDetalleComponent implements OnInit {
  readonly tipos = TIPO_MATRICULA_ETIQUETAS;
  readonly columnasMatricula = ['alumno', 'tipo', 'cursos', 'estado', 'acciones'];

  readonly seccion = signal<SeccionDto | null>(null);
  readonly cursos = signal<Curso[]>([]);
  readonly matriculas = signal<MatriculaDto[]>([]);
  readonly alumnos = signal<OpcionDto[]>([]);
  readonly error = signal<string | null>(null);
  readonly matriculando = signal(false);

  // Alumnos activos sin matrícula activa en la sección; en una sección regular, solo los de su carrera
  readonly disponibles = computed(() => {
    const s = this.seccion();
    const inscritos = new Set(this.matriculas().filter((m) => m.activo).map((m) => m.alumnoId));
    return this.alumnos().filter((a) => !inscritos.has(a.id) && (s?.tipo === 'REFUERZO' || a.grupoId === s?.carreraId));
  });

  readonly alumnoSeleccionado = new FormControl<number | null>(null, Validators.required);
  private id = 0;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly dialog: MatDialog,
    private readonly seccionesService: SeccionesService,
    private readonly cursosService: CursosService,
    private readonly catalogo: CatalogoService,
    private readonly notificacion: NotificacionService
  ) {}

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.catalogo.alumnos().subscribe((lista) => this.alumnos.set(lista));
    this.cargar();
  }

  etiquetaTipo(tipo: TipoMatricula): string {
    return this.tipos[tipo];
  }

  cargar(): void {
    forkJoin({
      seccion: this.seccionesService.obtener(this.id),
      cursos: this.cursosService.listarPorSeccion(this.id),
      matriculas: this.seccionesService.matriculas(this.id)
    }).subscribe({
      next: ({ seccion, cursos, matriculas }) => {
        this.seccion.set(seccion);
        this.cursos.set(cursos);
        this.matriculas.set(matriculas);
      },
      error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo cargar la sección'))
    });
  }

  matricular(): void {
    const alumnoId = this.alumnoSeleccionado.value;
    // Evita un segundo envío mientras la matrícula sigue en curso
    if (alumnoId === null || this.matriculando()) return;
    this.matriculando.set(true);
    this.seccionesService.matricular(this.id, alumnoId).pipe(finalize(() => this.matriculando.set(false))).subscribe({
      next: (m) => {
        this.notificacion.exito(`${m.alumnoNombre} matriculado(a) · ${this.tipos[m.tipo]}`);
        this.alumnoSeleccionado.reset();
        this.cargar();
      },
      error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo matricular'))
    });
  }

  retirar(m: MatriculaDto): void {
    const data: ConfirmDialogData = {
      titulo: 'Retirar de la sección',
      mensaje: `${m.alumnoNombre} dejará de llevar los cursos de esta sección. Sus notas se conservan.`,
      textoConfirmar: 'Retirar',
      icono: 'person_remove'
    };
    this.dialog.open(ConfirmDialogComponent, { data }).afterClosed().subscribe((ok: boolean) => {
      if (!ok) return;
      this.seccionesService.retirar(m.id).subscribe({
        next: () => {
          this.notificacion.exito('Matrícula retirada');
          this.cargar();
        },
        error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo retirar'))
      });
    });
  }
}
