import { Component, OnInit, ViewChild, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { finalize } from 'rxjs';
import { ROL_ETIQUETAS, ROLES, Rol } from '../../core/models/rol.model';
import { Usuario } from '../../core/models/usuario.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { UsuariosService } from '../services/usuarios.service';

type FiltroRol = Rol | 'todos';

@Component({
  selector: 'app-usuario-lista',
  standalone: false,
  templateUrl: './usuario-lista.component.html'
})
export class UsuarioListaComponent implements OnInit {
  readonly columnas = ['nombreCompleto', 'rol', 'activo', 'acciones'];
  readonly roles = ROLES;
  readonly etiquetas = ROL_ETIQUETAS;
  readonly datos = new MatTableDataSource<Usuario>([]);
  readonly usuarios = signal<Usuario[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly filtroRol = signal<FiltroRol>('todos');
  private texto = '';

  // Cantidad de usuarios por rol para los chips de filtro
  readonly conteo = computed(() => {
    const lista = this.usuarios();
    const porRol = Object.fromEntries(ROLES.map((r) => [r, lista.filter((u) => u.rol === r).length]));
    return { todos: lista.length, ...porRol } as Record<FiltroRol, number>;
  });

  @ViewChild(MatPaginator) set paginador(paginador: MatPaginator) {
    this.datos.paginator = paginador;
  }

  @ViewChild(MatSort) set orden(orden: MatSort) {
    this.datos.sort = orden;
  }

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly notificacion: NotificacionService,
    private readonly dialog: MatDialog,
    private readonly router: Router,
    readonly auth: AuthService
  ) {
    // nombreCompleto y rolEtiqueta son getters: se incluyen para ordenar y filtrar
    this.datos.sortingDataAccessor = (u, columna) =>
      columna === 'nombreCompleto' ? u.nombreCompleto : String(u[columna as keyof Usuario]);
    this.datos.filterPredicate = (u) => {
      const coincideRol = this.filtroRol() === 'todos' || u.rol === this.filtroRol();
      return coincideRol && `${u.nombreCompleto} ${u.email} ${u.dni}`.toLowerCase().includes(this.texto);
    };
  }

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.usuariosService
      .listar()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (usuarios) => {
          this.usuarios.set(usuarios);
          this.datos.data = usuarios;
        },
        error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudieron cargar los usuarios'))
      });
  }

  filtrar(texto: string): void {
    this.texto = texto.trim().toLowerCase();
    this.aplicarFiltro();
  }

  elegirRol(rol: FiltroRol): void {
    this.filtroRol.set(rol);
    this.aplicarFiltro();
  }

  abrir(usuario: Usuario): void {
    this.router.navigate(['/usuarios', usuario.id]);
  }

  esUsuarioActual(usuario: Usuario): boolean {
    return usuario.id === this.auth.sesion()?.id;
  }

  // Desactivar no borra: la cuenta deja de poder iniciar sesión y se conserva su historial
  desactivar(usuario: Usuario): void {
    const data: ConfirmDialogData = {
      titulo: 'Desactivar usuario',
      mensaje: `${usuario.nombreCompleto} no podrá iniciar sesión. Sus datos se conservan y podrá reactivarlo.`,
      textoConfirmar: 'Desactivar',
      icono: 'block'
    };
    this.dialog
      .open(ConfirmDialogComponent, { data })
      .afterClosed()
      .subscribe((confirmado: boolean) => {
        if (!confirmado) return;
        this.usuariosService.eliminar(usuario.id).subscribe({
          next: () => {
            this.notificacion.exito('Usuario desactivado');
            this.cargar();
          },
          error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo desactivar el usuario'))
        });
      });
  }

  reactivar(usuario: Usuario): void {
    this.usuariosService.reactivar(usuario.id).subscribe({
      next: () => {
        this.notificacion.exito('Usuario reactivado');
        this.cargar();
      },
      error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo reactivar el usuario'))
    });
  }

  private aplicarFiltro(): void {
    this.datos.filter = `${this.filtroRol()}|${this.texto}`;
    this.datos.paginator?.firstPage();
  }
}
