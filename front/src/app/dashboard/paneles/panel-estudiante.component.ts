import { Component, OnInit, computed, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { SharedModule } from '../../shared/shared.module';
import { AvanceDto, MiCursoDto, TIPO_MATRICULA_ETIQUETAS } from '../../core/models/academico.model';
import { PanelesService } from '../services/paneles.service';

interface GrupoPeriodo {
  periodo: string;
  cursos: MiCursoDto[];
}

// Panel del estudiante: avance de créditos para el título y sus cursos con notas por periodo (solo lectura)
@Component({
  selector: 'app-panel-estudiante',
  imports: [SharedModule],
  templateUrl: './panel-estudiante.component.html',
  styleUrl: './paneles.scss'
})
export class PanelEstudianteComponent implements OnInit {
  readonly tipos = TIPO_MATRICULA_ETIQUETAS;
  readonly cursos = signal<MiCursoDto[]>([]);
  readonly avance = signal<AvanceDto | null>(null);
  readonly cargando = signal(true);

  // Cursos agrupados por periodo, del más reciente al más antiguo
  readonly porPeriodo = computed<GrupoPeriodo[]>(() => {
    const grupos = new Map<string, MiCursoDto[]>();
    this.cursos().forEach((c) => grupos.set(c.periodo, [...(grupos.get(c.periodo) ?? []), c]));
    return [...grupos.entries()].map(([periodo, cursos]) => ({ periodo, cursos }));
  });

  readonly porcentajeCreditos = computed(() => {
    const a = this.avance();
    return a ? Math.min(Math.round((a.creditosAprobados / a.creditosRequeridos) * 100), 100) : 0;
  });

  // Promedio simple de los cursos que ya tienen promedio
  readonly promedioGeneral = computed(() => {
    const promedios = this.cursos().map((m) => m.promedio).filter((p): p is number => p !== null);
    return promedios.length ? (promedios.reduce((a, b) => a + Number(b), 0) / promedios.length).toFixed(1) : '—';
  });

  constructor(private readonly paneles: PanelesService) {}

  ngOnInit(): void {
    forkJoin({ cursos: this.paneles.misCursos(), avance: this.paneles.miAvance() }).subscribe({
      next: ({ cursos, avance }) => {
        this.cursos.set(cursos);
        this.avance.set(avance);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }
}
