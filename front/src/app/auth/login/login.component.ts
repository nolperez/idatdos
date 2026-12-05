import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';

interface CuentaDemo {
  rol: string;
  nombre: string;
  icono: string;
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);

  readonly formulario = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  readonly cuentasDemo: CuentaDemo[] = [
    { rol: 'Administrador', nombre: 'Ana Torres', icono: 'admin_panel_settings', email: 'admin@idat.edu.pe', password: 'Admin123' },
    { rol: 'Profesor', nombre: 'Carlos Mendoza', icono: 'co_present', email: 'profesor@idat.edu.pe', password: 'Profe123' },
    { rol: 'Estudiante', nombre: 'Lucía Quispe', icono: 'school', email: 'estudiante@idat.edu.pe', password: 'Estu123' }
  ];

  readonly anio = new Date().getFullYear();
  readonly cargando = signal(false);
  verPassword = false;
  readonly error = signal<string | null>(null);
  readonly sesionExpirada: boolean;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly notificacion: NotificacionService
  ) {
    this.sesionExpirada = this.route.snapshot.queryParamMap.get('motivo') === 'expirado';
  }

  usarCuenta(cuenta: CuentaDemo): void {
    this.formulario.setValue({ email: cuenta.email, password: cuenta.password });
    this.error.set(null);
  }

  ingresar(): void {
    // Evita un segundo envío mientras la petición sigue en curso
    if (this.cargando()) return;
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.error.set(null);
    this.auth
      .login(this.formulario.getRawValue())
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (usuario) => {
          this.notificacion.exito(`Bienvenido(a), ${usuario.nombre}`);
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          this.router.navigateByUrl(returnUrl ?? this.auth.rutaInicial());
        },
        error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo iniciar sesión'))
      });
  }
}
