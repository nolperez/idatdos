import { Component, OnInit, computed, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { SharedModule } from '../../shared/shared.module';
import { AvanceDto, MiCursoDto, TIPO_MATRICULA_ETIQUETAS } from '../../core/models/academico.model';
import { PONDERACION_FINAL, PONDERACION_PARCIAL } from '../../core/utils/promedio.util';
import { PanelesService } from '../services/paneles.service';

// Fila del detalle de notas: nota con decimales, su peso y lo que aporta al promedio
interface FilaDetalle {
  evaluacion: string;
  nota: number | null;
  ponderacion: number;
  aporte: number | null;
}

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

  // Tarjetas con el detalle de notas abierto
  private readonly abiertos = signal<ReadonlySet<number>>(new Set());

  constructor(private readonly paneles: PanelesService) {}

  estaAbierto(cursoId: number): boolean {
    return this.abiertos().has(cursoId);
  }

  alternarDetalle(cursoId: number): void {
    this.abiertos.update((actual) => {
      const nuevo = new Set(actual);
      if (!nuevo.delete(cursoId)) {
        nuevo.add(cursoId);
      }
      return nuevo;
    });
  }

  detalle(m: MiCursoDto): FilaDetalle[] {
    return [
      this.fila('Parcial', m.notaParcial, m.ponderacionParcial ?? PONDERACION_PARCIAL),
      this.fila('Final', m.notaFinal, m.ponderacionFinal ?? PONDERACION_FINAL)
    ];
  }

  private fila(evaluacion: string, nota: number | null, ponderacion: number): FilaDetalle {
    const valor = nota === null ? null : Number(nota);
    const peso = Number(ponderacion);
    return { evaluacion, nota: valor, ponderacion: peso, aporte: valor === null ? null : (valor * peso) / 100 };
  }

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
