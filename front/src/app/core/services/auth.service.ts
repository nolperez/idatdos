import { Injectable, computed, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { JwtPayload, LoginRequest, LoginResponse, RegistroRequest } from '../models/auth.model';
import { CarreraDto } from '../models/academico.model';
import { Rol } from '../models/rol.model';
import { Usuario } from '../models/usuario.model';
import { TokenStorageService } from './token-storage.service';
import { NotificacionService } from './notificacion.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly url = `${environment.apiUrl}/auth`;
  private readonly sesionActual = signal<JwtPayload | null>(null);
  private temporizadorExpiracion?: ReturnType<typeof setTimeout>;

  // Datos de la sesión actual (null si no hay sesión). Al ser un signal, las vistas se actualizan solas
  readonly sesion = this.sesionActual.asReadonly();
  readonly rol = computed<Rol | null>(() => this.sesionActual()?.rol ?? null);
  // Versión Observable para quien prefiera suscribirse (directiva appTieneRol)
  readonly sesion$ = toObservable(this.sesionActual);

  constructor(
    private readonly http: HttpClient,
    private readonly storage: TokenStorageService,
    private readonly router: Router,
    private readonly notificacion: NotificacionService
  ) {
    this.restaurarSesion();
  }

  login(credenciales: LoginRequest): Observable<Usuario> {
    return this.http.post<LoginResponse>(`${this.url}/login`, credenciales).pipe(
      tap((respuesta) => this.iniciarSesion(respuesta.token)),
      map((respuesta) => Usuario.desdeApi(respuesta.usuario))
    );
  }

  /** Registro de alumnos: la API crea la cuenta y devuelve el token, así el alumno entra directamente. */
  registrar(datos: RegistroRequest): Observable<Usuario> {
    return this.http.post<LoginResponse>(`${this.url}/registro`, datos).pipe(
      tap((respuesta) => this.iniciarSesion(respuesta.token)),
      map((respuesta) => Usuario.desdeApi(respuesta.usuario))
    );
  }

  // Carreras activas para el formulario de registro (endpoint público)
  carrerasDisponibles(): Observable<CarreraDto[]> {
    return this.http.get<CarreraDto[]>(`${this.url}/carreras`);
  }

  /**
   * Cierra la sesión: borra el token y vuelve al login.
   * El motivo 'expirado' muestra el aviso correspondiente en la pantalla de login.
   */
  logout(motivo?: 'expirado'): void {
    this.limpiarSesion();
    this.router.navigate(['/login'], { queryParams: motivo ? { motivo } : {} });
  }

  limpiarSesion(): void {
    clearTimeout(this.temporizadorExpiracion);
    this.storage.limpiar();
    this.sesionActual.set(null);
  }

  obtenerToken(): string | null {
    return this.storage.obtener();
  }

  // Hay sesión si existe un token bien formado y no vencido
  estaAutenticado(): boolean {
    const payload = this.decodificar(this.storage.obtener());
    return payload !== null && !this.estaVencido(payload);
  }

  // Indica si hay un token guardado aunque ya no sea válido (para avisar "sesión expirada")
  tieneTokenGuardado(): boolean {
    return this.storage.obtener() !== null;
  }

  tieneRol(roles: readonly Rol[]): boolean {
    const rol = this.rol();
    return rol !== null && roles.includes(rol);
  }

  // Vista inicial de cada rol después del login
  rutaInicial(): string {
    const rol = this.rol();
    return rol ? `/dashboard/${rol}` : '/login';
  }

  private iniciarSesion(token: string): void {
    const payload = this.decodificar(token);
    if (!payload) {
      throw new Error('La API devolvió un token inválido');
    }
    this.storage.guardar(token);
    this.sesionActual.set(payload);
    this.programarExpiracion(payload);
  }

  // Al recargar la página se recupera la sesión si el token sigue vigente
  private restaurarSesion(): void {
    const payload = this.decodificar(this.storage.obtener());
    if (payload && !this.estaVencido(payload)) {
      this.sesionActual.set(payload);
      this.programarExpiracion(payload);
    }
  }

  // Cierra la sesión automáticamente cuando el token llega a su fecha de expiración
  private programarExpiracion(payload: JwtPayload): void {
    clearTimeout(this.temporizadorExpiracion);
    const restante = payload.exp * 1000 - Date.now();
    this.temporizadorExpiracion = setTimeout(() => {
      this.notificacion.error('Su sesión ha expirado. Inicie sesión nuevamente.');
      this.logout('expirado');
    }, Math.max(restante, 0));
  }

  private estaVencido(payload: JwtPayload): boolean {
    return payload.exp * 1000 <= Date.now();
  }

  // Lee el payload del JWT (la firma la valida la API; aquí solo se revisa la estructura)
  private decodificar(token: string | null): JwtPayload | null {
    if (!token) {
      return null;
    }
    const partes = token.split('.');
    if (partes.length !== 3) {
      return null;
    }
    try {
      const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const payload = JSON.parse(new TextDecoder().decode(bytes)) as Partial<JwtPayload>;
      if (typeof payload.exp !== 'number' || typeof payload.id !== 'number' || !payload.rol) {
        return null;
      }
      return payload as JwtPayload;
    } catch {
      return null;
    }
  }
}
