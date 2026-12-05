import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ROL_ETIQUETAS, ROLES, Rol } from '../../core/models/rol.model';
import { UsuarioPayload } from '../../core/models/usuario.model';
import { CarreraDto } from '../../core/models/academico.model';
import { AuthService } from '../../core/services/auth.service';
import { ConCambiosPendientes } from '../../core/guards/cambios-pendientes.guard';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { CarrerasService } from '../../carreras/services/carreras.service';
import { UsuariosService } from '../services/usuarios.service';

const DNI = Validators.pattern(/^[0-9]{8}$/);

/**
 * Formulario para /usuarios/nuevo (POST) y /usuarios/:id/editar (PUT).
 * Según el rol se completan los datos del perfil: tabla docente o tabla alumno.
 */
@Component({
  selector: 'app-usuario-form',
  standalone: false,
  templateUrl: './usuario-form.component.html'
})
export class UsuarioFormComponent implements OnInit, ConCambiosPendientes {
  private readonly fb = inject(FormBuilder);

  readonly roles = ROLES;
  readonly etiquetas = ROL_ETIQUETAS;
  readonly formulario = this.fb.nonNullable.group({
    dni: ['', [Validators.required, DNI]],
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    apellido: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    rol: this.fb.nonNullable.control<Rol>('estudiante', Validators.required),
    activo: [true],
    password: ['', [Validators.required, Validators.minLength(6)]],
    docente: this.fb.group({
      especialidad: this.fb.control<string | null>(null, Validators.maxLength(150)),
      gradoAcademico: this.fb.control<string | null>(null, Validators.maxLength(100)),
      telefono: this.fb.control<string | null>(null, Validators.maxLength(20))
    }),
    alumno: this.fb.group({
      carreraId: this.fb.control<number | null>(null, Validators.required),
      dniApoderado: this.fb.control<string | null>(null, DNI),
      telefono: this.fb.control<string | null>(null, Validators.maxLength(20)),
      fechaNacimiento: this.fb.control<string | null>(null)
    })
  });

  readonly rolElegido = toSignal(this.formulario.controls.rol.valueChanges, { initialValue: 'estudiante' as Rol });
  readonly carreras = signal<CarreraDto[]>([]);
  readonly idUsuario = signal<number | null>(null);
  readonly guardando = signal(false);
  verPassword = false;
  editandoPropiaCuenta = false;
  readonly error = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly usuariosService: UsuariosService,
    private readonly carrerasService: CarrerasService,
    private readonly notificacion: NotificacionService,
    private readonly auth: AuthService
  ) {
    // Solo se valida el perfil que corresponde al rol elegido
    this.formulario.controls.rol.valueChanges.pipe(takeUntilDestroyed()).subscribe((rol) => this.ajustarPerfil(rol));
    this.ajustarPerfil('estudiante');
  }

  get esEdicion(): boolean {
    return this.idUsuario() !== null;
  }

  ngOnInit(): void {
    this.carrerasService.listar().subscribe((lista) => this.carreras.set(lista.filter((c) => c.activo)));
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    const idNumerico = Number(id);
    this.idUsuario.set(idNumerico);
    // Al editar la contraseña es opcional: si se deja vacía se conserva la actual
    const password = this.formulario.controls.password;
    password.setValidators(Validators.minLength(6));
    password.updateValueAndValidity();

    // Regla de negocio: el administrador no puede quitarse el rol ni desactivar su propia cuenta
    if (idNumerico === this.auth.sesion()?.id) {
      this.editandoPropiaCuenta = true;
      this.formulario.controls.rol.disable();
      this.formulario.controls.activo.disable();
    }

    this.usuariosService.obtener(idNumerico).subscribe({
      next: (u) => {
        this.formulario.patchValue({
          dni: u.dni, nombre: u.nombre, apellido: u.apellido, email: u.email, rol: u.rol, activo: u.activo, password: '',
          docente: u.docente ?? {}, alumno: u.alumno ?? {}
        });
        this.ajustarPerfil(u.rol);
      },
      error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo cargar el usuario'))
    });
  }

  // Lo consulta cambiosPendientesGuard antes de salir de la página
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

    const { password, docente, alumno, ...resto } = this.formulario.getRawValue();
    const datos: UsuarioPayload = {
      ...resto,
      ...(password ? { password } : {}),
      ...(resto.rol === 'profesor' ? { docente } : {}),
      ...(resto.rol === 'estudiante'
        ? { alumno: { ...alumno, carreraId: alumno.carreraId!, dniApoderado: alumno.dniApoderado || null } }
        : {})
    };
    const peticion = this.esEdicion
      ? this.usuariosService.actualizar(this.idUsuario()!, datos)
      : this.usuariosService.crear(datos);

    this.guardando.set(true);
    this.error.set(null);
    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: (usuario) => {
        this.notificacion.exito(`Usuario ${usuario.nombreCompleto} ${this.esEdicion ? 'actualizado' : 'creado'} correctamente`);
        this.formulario.markAsPristine();
        this.router.navigate(['/usuarios']);
      },
      error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo guardar el usuario'))
    });
  }

  private ajustarPerfil(rol: Rol): void {
    const { docente, alumno } = this.formulario.controls;
    if (rol === 'profesor') docente.enable({ emitEvent: false }); else docente.disable({ emitEvent: false });
    if (rol === 'estudiante') alumno.enable({ emitEvent: false }); else alumno.disable({ emitEvent: false });
  }
}
