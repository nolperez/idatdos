import { Pipe, PipeTransform } from '@angular/core';
import { CONDICION_ETIQUETAS, Condicion } from '../../core/models/academico.model';

/**
 * Muestra la condición académica que calcula la API ('aprobado', 'desaprobado', 'pendiente')
 * como texto legible. Uso: {{ matricula.condicion | condicion }}
 */
@Pipe({ name: 'condicion', standalone: false })
export class CondicionPipe implements PipeTransform {
  transform(condicion: Condicion | null | undefined): string {
    return condicion ? CONDICION_ETIQUETAS[condicion] : '';
  }
}
