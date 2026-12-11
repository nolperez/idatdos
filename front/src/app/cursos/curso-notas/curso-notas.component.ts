import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, finalize, forkJoin, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Curso } from '../../core/models/curso.model';
import { Condicion, NotasAlumnoDto, TIPO_MATRICULA_ETIQUETAS, TipoMatricula } from '../../core/models/academico.model';
import { ConCambiosPendientes } from '../../core/guards/cambios-pendientes.guard';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { calcularPromedio } from '../../core/utils/promedio.util';
import { CursosService } from '../services/cursos.service';
import { NotasService } from '../services/notas.service';

type FormularioNotas = FormGroup<{
  notaParcial: FormControl<number | null>;
  notaFinal: FormControl<number | null>;
}>;

const VALIDADORES_NOTA = [Validators.min(0), Validators.max(20)];

/**
 * Ruta anidada /cursos/:id/notas
 *  - Docente asignado: registra, edita y elimina las notas Parcial y Final (tabla nota_curso).
 *  - Administrador: solo consulta; la matrícula se gestiona en la sección.
 */
@Component({
  selector: 'app-curso-notas',
  standalone: false,
  templateUrl: './curso-notas.component.html'
})
export class CursoNotasComponent implements OnInit, ConCambiosPendientes {
  private readonly fb = inject(FormBuilder);

  readonly columnas = ['estudiante', 'notaParcial', 'notaFinal', 'promedio', 'condicion', 'acciones'];
  readonly tipos = TIPO_MATRICULA_ETIQUETAS;

  readonly curso = signal<Curso | null>(null);
  readonly filas = signal<NotasAlumnoDto[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly guardandoId = signal<number | null>(null);
  readonly guardandoTodo = signal(false);

  readonly esAdmin = computed(() => this.auth.rol() === 'admin');
  readonly esProfesor = computed(() => this.auth.rol() === 'profesor');
  // Califican el docente asignado (la ruta ya lo exige) y el administrador, cuando el curso está activo y ya inició
  readonly puedeCalificar = computed(() => {
    const curso = this.curso();
    return (this.esProfesor() || this.esAdmin()) && !!curso && curso.activo && curso.estado !== 'proximo';
  });

  // Resumen del curso
  readonly aprobados = computed(() => this.filas().filter((f) => f.condicion === 'aprobado').length);
  readonly desaprobados = computed(() => this.filas().filter((f) => f.condicion === 'desaprobado').length);
  readonly pendientes = computed(() => this.filas().filter((f) => f.condicion === 'pendiente').length);
  readonly promedioCurso = computed(() => {
    const promedios = this.filas().map((f) => f.promedio).filter((p): p is number => p !== null);
    return promedios.length ? (promedios.reduce((a, b) => a + Number(b), 0) / promedios.length).toFixed(1) : '—';
  });

  private formularios = new Map<number, FormularioNotas>();
  // Cada guardado pide recargar; switchMap descarta las respuestas viejas si llegan en desorden
  private readonly recargas = new Subject<void>();
  cursoId = 0;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly cursosService: CursosService,
    private readonly notasService: NotasService,
    private readonly notificacion: NotificacionService,
    private readonly auth: AuthService
  ) {
    this.recargas
      .pipe(switchMap(() => this.notasService.listarPorCurso(this.cursoId)), takeUntilDestroyed())
      .subscribe((filas) => {
        filas.forEach((f) => this.formularios.get(f.alumnoId)?.reset(this.valoresIniciales(f)));
        this.filas.set(filas);
      });
  }

  ngOnInit(): void {
    this.cursoId = Number(this.route.snapshot.paramMap.get('id'));
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({ curso: this.cursosService.obtener(this.cursoId), filas: this.notasService.listarPorCurso(this.cursoId) })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: ({ curso, filas }) => {
          this.curso.set(curso);
          this.formularios = new Map(filas.map((f) => [f.alumnoId, this.crearFormulario(f)]));
          this.filas.set(filas);
        },
        error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo cargar la información del curso'))
      });
  }

  etiquetaTipo(tipo: TipoMatricula): string {
    return this.tipos[tipo];
  }

  formulario(fila: NotasAlumnoDto): FormularioNotas {
    return this.formularios.get(fila.alumnoId)!;
  }

  // Filas con notas modificadas y aún sin guardar
  get filasModificadas(): NotasAlumnoDto[] {
    return this.filas().filter((f) => this.formularios.get(f.alumnoId)?.dirty);
  }

  tieneCambiosPendientes(): boolean {
    return this.filasModificadas.length > 0;
  }

  // Promedio ponderado (50 % / 50 %) con los valores escritos, antes de guardar
  vistaPrevia(fila: NotasAlumnoDto): { promedio: number | null; condicion: Condicion } {
    const { notaParcial, notaFinal } = this.formulario(fila).getRawValue();
    return calcularPromedio(notaParcial, notaFinal);
  }

  guardarFila(fila: NotasAlumnoDto): void {
    // Evita un segundo envío mientras se guarda otra fila o todo el curso
    if (this.guardandoId() !== null || this.guardandoTodo()) return;
    const formulario = this.formulario(fila);
    if (formulario.invalid) {
      formulario.markAllAsTouched();
      return;
    }
    const { notaParcial, notaFinal } = formulario.getRawValue();
    this.guardandoId.set(fila.alumnoId);
    this.notasService
      .guardarFila(this.cursoId, fila, notaParcial, notaFinal)
      .pipe(finalize(() => this.guardandoId.set(null)))
      .subscribe({
        next: () => {
          this.notificacion.exito(`Notas de ${fila.alumnoNombre} guardadas`);
          this.recargarFilas();
        },
        error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudieron guardar las notas'))
      });
  }

  // Guarda en una sola acción todas las filas modificadas y válidas
  guardarTodo(): void {
    if (this.guardandoTodo() || this.guardandoId() !== null) return;
    const filas = this.filasModificadas.filter((f) => this.formulario(f).valid);
    if (!filas.length) return;
    this.guardandoTodo.set(true);
    forkJoin(filas.map((f) => {
      const { notaParcial, notaFinal } = this.formulario(f).getRawValue();
      return this.notasService.guardarFila(this.cursoId, f, notaParcial, notaFinal);
    }))
      .pipe(finalize(() => this.guardandoTodo.set(false)))
      .subscribe({
        next: () => {
          this.notificacion.exito(`Se guardaron las notas de ${filas.length} estudiante(s)`);
          this.recargarFilas();
        },
        error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudieron guardar todas las notas'))
      });
  }

  descartarCambios(): void {
    this.filas().forEach((f) => this.formulario(f).reset(this.valoresIniciales(f)));
  }

  // Vuelve a consultar para mostrar el promedio y la condición que calcula la API
  private recargarFilas(): void {
    this.recargas.next();
  }

  private valoresIniciales(f: NotasAlumnoDto) {
    return {
      notaParcial: f.parcial ? Number(f.parcial.calificacion) : null,
      notaFinal: f.notaFinal ? Number(f.notaFinal.calificacion) : null
    };
  }

  private crearFormulario(f: NotasAlumnoDto): FormularioNotas {
    const iniciales = this.valoresIniciales(f);
    return this.fb.group({
      notaParcial: this.fb.control<number | null>(iniciales.notaParcial, VALIDADORES_NOTA),
      notaFinal: this.fb.control<number | null>(iniciales.notaFinal, VALIDADORES_NOTA)
    });
  }
}
