import { Condicion } from '../models/academico.model';

/** Nota mínima aprobatoria en escala vigesimal (10.5 se redondea a 11). Debe coincidir con la API. */
export const NOTA_APROBATORIA = 10.5;
export const PONDERACION_PARCIAL = 50;
export const PONDERACION_FINAL = 50;

/**
 * Promedio ponderado de Parcial y Final, redondeado a 1 decimal (misma fórmula que ReglasAcademicas en la API).
 * Se usa solo para la vista previa mientras el docente escribe; el valor oficial lo devuelve la API.
 */
export function calcularPromedio(parcial: number | null, notaFinal: number | null): { promedio: number | null; condicion: Condicion } {
  if (parcial === null || notaFinal === null) {
    return { promedio: null, condicion: 'pendiente' };
  }
  const suma = parcial * PONDERACION_PARCIAL + notaFinal * PONDERACION_FINAL;
  const promedio = Math.round((suma / (PONDERACION_PARCIAL + PONDERACION_FINAL)) * 10) / 10;
  return { promedio, condicion: promedio >= NOTA_APROBATORIA ? 'aprobado' : 'desaprobado' };
}
