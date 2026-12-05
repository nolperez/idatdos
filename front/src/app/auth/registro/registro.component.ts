import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { CarreraDto } from '../../core/models/academico.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';

// Las dos contraseñas deben coincidir
function contrasenasIguales(grupo: AbstractControl): ValidationErrors | null {
  return grupo.get('password')?.value === grupo.get('confirmacion')?.value ? null : { contrasenasDistintas: true };
}

/**
 * Registro público de alumnos. Los docentes y administradores no se registran aquí:
 * sus cuentas las crea el administrador. Al terminar, el alumno entra directamente a su panel.
 */
@Component({
  selector: 'app-registro',
  standalone: false,
  templateUrl: './registro.component.html',
  styleUrls: ['../login/login.component.scss', './registro.component.scss']
})
export class RegistroComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly formulario = this.fb.nonNullable.group(
    {
      dni: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]],
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      apellido: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
      carreraId: this.fb.control<number | null>(null, Validators.required),
      telefono: [''],
      fechaNacimiento: [''],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmacion: ['', Validators.required]
    },
    { validators: contrasenasIguales }
  );

  readonly carreras = signal<CarreraDto[]>([]);
  readonly anio = new Date().getFullYear();
  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  verPassword = false;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly notificacion: NotificacionService
  ) {}

  ngOnInit(): void {
    this.auth.carrerasDisponibles().subscribe({
      next: (lista) => this.carreras.set(lista),
      error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudieron cargar las carreras'))
    });
  }

  registrar(): void {
    // Evita un segundo envío mientras la petición sigue en curso
    if (this.enviando()) return;
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { confirmacion, telefono, fechaNacimiento, carreraId, ...datos } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.error.set(null);
    this.auth
      .registrar({ ...datos, carreraId: carreraId!, telefono: telefono || null, fechaNacimiento: fechaNacimiento || null })
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (usuario) => {
          this.notificacion.exito(`¡Bienvenido(a), ${usuario.nombre}! El administrador te matriculará en tu ciclo.`);
          this.router.navigateByUrl(this.auth.rutaInicial());
        },
        error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo crear la cuenta'))
      });
  }
}
