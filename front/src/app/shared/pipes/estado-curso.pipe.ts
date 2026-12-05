import { Pipe, PipeTransform } from '@angular/core';
import { EstadoCurso } from '../../core/models/curso.model';

type FormatoEstado = 'texto' | 'icono' | 'clase';

const ESTADOS: Record<EstadoCurso, Record<FormatoEstado, string>> = {
  proximo: { texto: 'Próximo a iniciar', icono: 'schedule', clase: 'estado-proximo' },
  activo: { texto: 'En curso', icono: 'play_circle', clase: 'estado-activo' },
  finalizado: { texto: 'Finalizado', icono: 'task_alt', clase: 'estado-finalizado' }
};

/**
 * Convierte el código de estado que guarda la API ('proximo', 'activo', 'finalizado')
 * en el texto, icono o clase CSS que se muestra en la interfaz.
 * Uso: {{ curso.estado | estadoCurso }}  ·  {{ curso.estado | estadoCurso:'icono' }}
 */
@Pipe({ name: 'estadoCurso', standalone: false })
export class EstadoCursoPipe implements PipeTransform {
  transform(estado: EstadoCurso | null | undefined, formato: FormatoEstado = 'texto'): string {
    if (!estado || !ESTADOS[estado]) {
      return formato === 'texto' ? 'Sin estado' : '';
    }
    return ESTADOS[estado][formato];
  }
}
