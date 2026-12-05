import { Component, OnInit, ViewChild, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { finalize } from 'rxjs';
import { Curso, ESTADOS_CURSO, EstadoCurso } from '../../core/models/curso.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { CursosService } from '../services/cursos.service';

type FiltroEstado = EstadoCurso | 'todos';

@Component({
  selector: 'app-curso-lista',
  standalone: false,
  templateUrl: './curso-lista.component.html'
})
export class CursoListaComponent implements OnInit {
  readonly columnas = ['curso', 'fechaInicio', 'matriculados', 'estado', 'acciones'];
  readonly estados = ESTADOS_CURSO;
  readonly datos = new MatTableDataSource<Curso>([]);
  readonly cursos = signal<Curso[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly filtroEstado = signal<FiltroEstado>('todos');
  private texto = '';

  // Cantidad de cursos por estado para los chips de filtro
  readonly conteo = computed(() => {
    const lista = this.cursos();
    const porEstado = Object.fromEntries(ESTADOS_CURSO.map((e) => [e, lista.filter((c) => c.estado === e).length]));
    return { todos: lista.length, ...porEstado } as Record<FiltroEstado, number>;
  });

  @ViewChild(MatPaginator) set paginador(paginador: MatPaginator) {
    this.datos.paginator = paginador;
  }

  @ViewChild(MatSort) set orden(orden: MatSort) {
    this.datos.sort = orden;
  }

  constructor(
    private readonly cursosService: CursosService,
    private readonly notificacion: NotificacionService,
    private readonly dialog: MatDialog,
    private readonly router: Router,
    readonly auth: AuthService
  ) {
    this.datos.sortingDataAccessor = (c, columna) =>
      columna === 'curso' ? c.nombre : String(c[columna as keyof Curso] ?? '');
    // Filtro combinado: texto libre + estado seleccionado
    this.datos.filterPredicate = (c) => {
      const coincideEstado = this.filtroEstado() === 'todos' || c.estado === this.filtroEstado();
      const contenido = `${c.codigo} ${c.nombre} ${c.profesorNombre ?? ''} ${c.seccionNombre} ${c.periodo}`.toLowerCase();
      return coincideEstado && contenido.includes(this.texto);
    };
  }

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.cursosService
      .listar()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (cursos) => {
          this.cursos.set(cursos);
          this.datos.data = cursos;
        },
        error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudieron cargar los cursos'))
      });
  }

  // Notas: el admin gestiona matrículas de cualquier curso; el profesor solo califica los cursos que dicta
  puedeVerNotas(curso: Curso): boolean {
    return this.auth.rol() === 'admin' || (this.auth.rol() === 'profesor' && curso.esDictadoPor(this.auth.sesion()?.id));
  }

  filtrar(texto: string): void {
    this.texto = texto.trim().toLowerCase();
    this.aplicarFiltro();
  }

  elegirEstado(estado: FiltroEstado): void {
    this.filtroEstado.set(estado);
    this.aplicarFiltro();
  }

  abrir(curso: Curso): void {
    this.router.navigate(['/cursos', curso.id]);
  }

  ocupacion(curso: Curso): number {
    return curso.cupos ? Math.min(Math.round((curso.matriculados / curso.cupos) * 100), 100) : 0;
  }

  // Desactivar no borra: el curso deja de verse para docentes y alumnos, y conserva sus notas
  desactivar(curso: Curso): void {
    const data: ConfirmDialogData = {
      titulo: 'Desactivar curso',
      mensaje: `"${curso.nombre}" (${curso.codigo}) dejará de verse para docentes y alumnos. Sus notas se conservan y podrá reactivarlo.`,
      textoConfirmar: 'Desactivar',
      icono: 'block'
    };
    this.dialog
      .open(ConfirmDialogComponent, { data })
      .afterClosed()
      .subscribe((confirmado: boolean) => {
        if (!confirmado) return;
        this.cursosService.eliminar(curso.id).subscribe({
          next: () => {
            this.notificacion.exito('Curso desactivado');
            this.cargar();
          },
          error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo desactivar el curso'))
        });
      });
  }

  reactivar(curso: Curso): void {
    this.cursosService.reactivar(curso.id).subscribe({
      next: () => {
        this.notificacion.exito('Curso reactivado');
        this.cargar();
      },
      error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo reactivar el curso'))
    });
  }

  private aplicarFiltro(): void {
    // Cualquier valor distinto fuerza a MatTableDataSource a volver a filtrar
    this.datos.filter = `${this.filtroEstado()}|${this.texto}`;
    this.datos.paginator?.firstPage();
  }
}
