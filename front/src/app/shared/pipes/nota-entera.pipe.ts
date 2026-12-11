import { Pipe, PipeTransform } from '@angular/core';

/**
 * Muestra una nota vigesimal como número entero, redondeando 0.5 hacia arriba
 * (10.5 → 11), igual que el acta de notas. Sin nota devuelve un guion.
 * Uso: {{ curso.promedio | notaEntera }}
 */
@Pipe({ name: 'notaEntera', standalone: false })
export class NotaEnteraPipe implements PipeTransform {
  transform(nota: number | string | null | undefined): string {
    if (nota === null || nota === undefined || nota === '') {
      return '—';
    }
    return String(Math.round(Number(nota)));
  }
}
