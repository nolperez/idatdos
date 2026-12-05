import { Component, OnInit, computed, signal } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { CursoDocente, PanelesService } from '../services/paneles.service';

// Panel del profesor: cursos asignados (de cualquier ciclo) con el avance de calificación
@Component({
  selector: 'app-panel-profesor',
  imports: [SharedModule],
  templateUrl: './panel-profesor.component.html',
  styleUrl: './paneles.scss'
})
export class PanelProfesorComponent implements OnInit {
  readonly misCursos = signal<CursoDocente[]>([]);
  readonly cargando = signal(true);

  readonly totalEstudiantes = computed(() => this.misCursos().reduce((t, c) => t + c.alumnos, 0));
  readonly notasPendientes = computed(() => this.misCursos().reduce((t, c) => t + (c.alumnos - c.calificados), 0));
  readonly enDictado = computed(() => this.misCursos().filter((c) => c.curso.estado === 'activo').length);

  constructor(private readonly paneles: PanelesService) {}

  ngOnInit(): void {
    this.paneles.cursosDelDocente().subscribe({
      next: (cursos) => {
        this.misCursos.set(cursos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  porcentaje(item: CursoDocente): number {
    return item.alumnos ? Math.round((item.calificados / item.alumnos) * 100) : 0;
  }
}
