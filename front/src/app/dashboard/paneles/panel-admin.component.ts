import { Component, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { SharedModule } from '../../shared/shared.module';
import { Curso, ESTADOS_CURSO, EstadoCurso } from '../../core/models/curso.model';
import { ROL_ETIQUETAS, ROLES, Rol } from '../../core/models/rol.model';
import { CursosService } from '../../cursos/services/cursos.service';
import { UsuariosService } from '../../usuarios/services/usuarios.service';

interface Distribucion<T> {
  clave: T;
  etiqueta: string;
  valor: number;
  porcentaje: number;
}

function porcentaje(valor: number, total: number): number {
  return total === 0 ? 0 : Math.round((valor / total) * 100);
}

// Panel del administrador: indicadores generales, accesos rápidos y próximos inicios
@Component({
  selector: 'app-panel-admin',
  imports: [SharedModule],
  templateUrl: './panel-admin.component.html',
  styleUrl: './paneles.scss'
})
export class PanelAdminComponent implements OnInit {
  readonly cargando = signal(true);
  readonly totalUsuarios = signal(0);
  readonly totalCursos = signal(0);
  readonly totalMatriculas = signal(0);
  readonly cursosActivos = signal(0);
  readonly usuariosPorRol = signal<Distribucion<Rol>[]>([]);
  readonly cursosPorEstado = signal<Distribucion<EstadoCurso>[]>([]);
  readonly proximos = signal<Curso[]>([]);

  constructor(
    private readonly cursosService: CursosService,
    private readonly usuariosService: UsuariosService
  ) {}

  ngOnInit(): void {
    forkJoin({ usuarios: this.usuariosService.listar(), todos: this.cursosService.listar() }).subscribe({
      next: ({ usuarios, todos }) => {
        // El administrador recibe también los cursos desactivados; los indicadores usan solo los activos
        const cursos = todos.filter((c) => c.activo);
        this.totalUsuarios.set(usuarios.filter((u) => u.activo).length);
        this.totalCursos.set(cursos.length);
        this.totalMatriculas.set(cursos.reduce((total, c) => total + c.matriculados, 0));
        this.cursosActivos.set(cursos.filter((c) => c.estado === 'activo').length);
        this.usuariosPorRol.set(ROLES.map((rol) => {
          const valor = usuarios.filter((u) => u.rol === rol).length;
          return { clave: rol, etiqueta: ROL_ETIQUETAS[rol], valor, porcentaje: porcentaje(valor, usuarios.length) };
        }));
        this.cursosPorEstado.set(ESTADOS_CURSO.map((estado) => {
          const valor = cursos.filter((c) => c.estado === estado).length;
          return { clave: estado, etiqueta: estado, valor, porcentaje: porcentaje(valor, cursos.length) };
        }));
        this.proximos.set(cursos
          .filter((c) => c.diasParaInicio() >= 0)
          .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))
          .slice(0, 5));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }
}
