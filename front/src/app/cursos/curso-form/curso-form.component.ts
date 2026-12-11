import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, ValidationErrors, Validators } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { CursoPayload } from '../../core/models/curso.model';
import { OpcionDto, SeccionDto } from '../../core/models/academico.model';
import { ConCambiosPendientes } from '../../core/guards/cambios-pendientes.guard';
import { CatalogoService } from '../../core/services/catalogo.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { SeccionesService } from '../../secciones/services/secciones.service';
import { CursosService } from '../services/cursos.service';

// La fecha de fin no puede ser anterior a la de inicio
// Minúsculas y sin tildes, para que "jose" encuentre a "José"
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function rangoFechasValido(grupo: AbstractControl): ValidationErrors | null {
  const inicio = grupo.get('fechaInicio')?.value as string;
  const fin = grupo.get('fechaFin')?.value as string;
  return inicio && fin && fin < inicio ? { rangoFechas: true } : null;
}

// Un mismo formulario sirve para /cursos/nuevo (POST) y /cursos/:id/editar (PUT). Solo lo usa el administrador
@Component({
  selector: 'app-curso-form',
  standalone: false,
  templateUrl: './curso-form.component.html'
})
export class CursoFormComponent implements OnInit, ConCambiosPendientes {
  private readonly fb = inject(FormBuilder);

  readonly formulario = this.fb.group(
    {
      seccionId: this.fb.control<number | null>(null, Validators.required),
      codigo: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(10)]),
      nombre: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
      descripcion: this.fb.nonNullable.control(''),
      creditos: this.fb.nonNullable.control(3, [Validators.required, Validators.min(0), Validators.max(10)]),
      docenteId: this.fb.control<number | null>(null),
      fechaInicio: this.fb.nonNullable.control('', Validators.required),
      fechaFin: this.fb.nonNullable.control('', Validators.required),
      activo: this.fb.nonNullable.control(true)
    },
    { validators: rangoFechasValido }
  );

  readonly secciones = signal<SeccionDto[]>([]);
  readonly docentes = signal<OpcionDto[]>([]);

  // Buscador del docente: no forma parte del payload; al elegir una opción se copia su id a docenteId
  readonly busquedaDocente = new FormControl<string | OpcionDto | null>('');
  private readonly textoDocente = toSignal(this.busquedaDocente.valueChanges, { initialValue: '' as string | OpcionDto | null });

  // Cada palabra escrita debe aparecer en el nombre, la especialidad o el email; primero los que empiezan igual
  readonly docentesFiltrados = computed(() => {
    const valor = this.textoDocente();
    const consulta = typeof valor === 'string' ? normalizar(valor) : '';
    if (!consulta) {
      return this.docentes();
    }
    const palabras = consulta.split(/\s+/);
    return this.docentes()
      .filter((d) => {
        const texto = normalizar(`${d.nombre} ${d.detalle ?? ''}`);
        return palabras.every((p) => texto.includes(p));
      })
      .sort((a, b) => Number(normalizar(b.nombre).startsWith(consulta)) - Number(normalizar(a.nombre).startsWith(consulta)));
  });
  readonly idCurso = signal<number | null>(null);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);

  private readonly seccionElegida = toSignal(this.formulario.controls.seccionId.valueChanges, { initialValue: null });
  // Sección seleccionada: define si el curso es de refuerzo (0 créditos)
  readonly seccion = computed(() => this.secciones().find((s) => s.id === this.seccionElegida()) ?? null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly cursosService: CursosService,
    private readonly seccionesService: SeccionesService,
    private readonly catalogo: CatalogoService,
    private readonly notificacion: NotificacionService
  ) {
    // Los cursos de refuerzo no dan créditos
    this.formulario.controls.seccionId.valueChanges.pipe(takeUntilDestroyed()).subscribe((id) => {
      const refuerzo = this.secciones().find((s) => s.id === id)?.tipo === 'REFUERZO';
      const creditos = this.formulario.controls.creditos;
      if (refuerzo) {
        creditos.setValue(0);
        creditos.disable();
      } else {
        creditos.enable();
      }
    });
  }

  get esEdicion(): boolean {
    return this.idCurso() !== null;
  }

  ngOnInit(): void {
    this.catalogo.docentes().subscribe((lista) => {
      this.docentes.set(lista);
      this.mostrarDocenteElegido();
    });
    this.seccionesService.listar().subscribe((lista) => {
      this.secciones.set(lista.filter((s) => s.activo));
      // Desde el detalle de una sección se llega con ?seccionId=
      const preseleccion = Number(this.route.snapshot.queryParamMap.get('seccionId'));
      if (!this.esEdicion && preseleccion) {
        this.formulario.controls.seccionId.setValue(preseleccion);
      } else {
        this.formulario.controls.seccionId.updateValueAndValidity();
      }
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const idNumerico = Number(id);
      this.idCurso.set(idNumerico);
      this.cursosService.obtener(idNumerico).subscribe({
        next: (curso) => {
          this.formulario.patchValue({ ...curso, descripcion: curso.descripcion ?? '' });
          this.mostrarDocenteElegido();
        },
        error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo cargar el curso'))
      });
    }
  }

  mostrarDocente = (valor: string | OpcionDto | null): string =>
    typeof valor === 'string' ? valor : valor?.nombre ?? '';

  elegirDocente(evento: MatAutocompleteSelectedEvent): void {
    const docente = evento.option.value as OpcionDto | null;
    const control = this.formulario.controls.docenteId;
    if (control.value !== (docente?.id ?? null)) {
      control.setValue(docente?.id ?? null);
      control.markAsDirty();
    }
    this.busquedaDocente.setValue(docente);
  }

  limpiarDocente(): void {
    this.busquedaDocente.setValue('');
    if (this.formulario.controls.docenteId.value !== null) {
      this.formulario.controls.docenteId.setValue(null);
      this.formulario.controls.docenteId.markAsDirty();
    }
  }

  // Si se sale del campo con un texto que no es una opción, se vuelve a mostrar el docente elegido
  alSalirDelBuscador(): void {
    if (typeof this.busquedaDocente.value === 'string') {
      if (this.busquedaDocente.value.trim() === '') {
        this.limpiarDocente();
      } else {
        this.mostrarDocenteElegido();
      }
    }
  }

  private mostrarDocenteElegido(): void {
    const id = this.formulario.controls.docenteId.value;
    this.busquedaDocente.setValue(this.docentes().find((d) => d.id === id) ?? '');
  }

  // Lo consulta cambiosPendientesGuard antes de salir de la página
  tieneCambiosPendientes(): boolean {
    return this.formulario.dirty;
  }

  etiquetaSeccion(s: SeccionDto): string {
    const ciclo = s.tipo === 'REFUERZO' ? 'Refuerzo' : `Ciclo ${s.numeroCiclo}`;
    return `${s.nombre} · ${s.periodo} · ${ciclo} (${s.cursos}${s.tipo === 'REGULAR' ? '/5' : ''} cursos)`;
  }

  guardar(): void {
    // Evita un segundo envío mientras la petición sigue en curso
    if (this.guardando()) return;
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const datos: CursoPayload = { ...valores, seccionId: valores.seccionId! };
    const peticion = this.esEdicion
      ? this.cursosService.actualizar(this.idCurso()!, datos)
      : this.cursosService.crear(datos);

    this.guardando.set(true);
    this.error.set(null);
    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: (curso) => {
        this.notificacion.exito(`Curso "${curso.nombre}" ${this.esEdicion ? 'actualizado' : 'creado'} correctamente`);
        this.formulario.markAsPristine();
        this.router.navigate(['/cursos', curso.id]);
      },
      error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo guardar el curso'))
    });
  }
}
