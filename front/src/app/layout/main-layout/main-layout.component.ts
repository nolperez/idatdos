import { Component, OnDestroy, computed, signal } from '@angular/core';
import { formatDate } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Subscription } from 'rxjs';
import { Rol, ROL_ETIQUETAS } from '../../core/models/rol.model';
import { AuthService } from '../../core/services/auth.service';
import { TituloPaginaService } from '../../core/services/titulo-pagina.service';

interface EnlaceMenu {
  ruta: string;
  texto: string;
  icono: string;
  roles: Rol[];
}

// Estructura de la zona privada: menú lateral, barra superior y <router-outlet> para las rutas hijas
@Component({
  selector: 'app-main-layout',
  standalone: false,
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent implements OnDestroy {
  // El docente y el alumno solo ven sus propios cursos, por eso el enlace dice "Mis cursos"
  readonly enlaces = computed<EnlaceMenu[]>(() => [
    { ruta: '/dashboard', texto: 'Inicio', icono: 'space_dashboard', roles: ['admin', 'profesor', 'estudiante'] },
    { ruta: '/cursos', texto: this.auth.rol() === 'admin' ? 'Cursos' : 'Mis cursos', icono: 'menu_book', roles: ['admin', 'profesor', 'estudiante'] },
    { ruta: '/secciones', texto: 'Secciones y matrícula', icono: 'view_module', roles: ['admin'] },
    { ruta: '/carreras', texto: 'Carreras', icono: 'account_tree', roles: ['admin'] },
    { ruta: '/usuarios', texto: 'Usuarios', icono: 'group', roles: ['admin'] }
  ]);

  readonly esMovil = signal(false);
  readonly nombreUsuario = computed(() => this.auth.sesion()?.nombre ?? '');
  readonly correo = computed(() => this.auth.sesion()?.sub ?? '');
  readonly rolEtiqueta = computed(() => {
    const rol = this.auth.rol();
    return rol ? ROL_ETIQUETAS[rol] : '';
  });
  // Ej. "Viernes 27 de noviembre"
  readonly fechaTexto = (() => {
    const texto = formatDate(new Date(), "EEEE d 'de' MMMM", 'es-PE');
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  })();
  private readonly suscripcion: Subscription;

  constructor(
    readonly auth: AuthService,
    readonly tituloPagina: TituloPaginaService,
    breakpoints: BreakpointObserver
  ) {
    // Debajo de 960 px el menú lateral se vuelve desplegable
    this.suscripcion = breakpoints.observe('(max-width: 959px)').subscribe((estado) => this.esMovil.set(estado.matches));
  }

  cerrarSesion(): void {
    this.auth.logout();
  }

  ngOnDestroy(): void {
    this.suscripcion.unsubscribe();
  }
}
