import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Evaluacion, NotaDto, NotasAlumnoDto } from '../../core/models/academico.model';

/**
 * Notas de un curso (tabla nota_curso): una fila por evaluación.
 * POST /cursos/:id/notas · PUT /notas/:id · DELETE /notas/:id (desactiva)
 */
@Injectable({ providedIn: 'root' })
export class NotasService {
  private readonly url = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  listarPorCurso(cursoId: number): Observable<NotasAlumnoDto[]> {
    return this.http.get<NotasAlumnoDto[]>(`${this.url}/cursos/${cursoId}/notas`);
  }

  crear(cursoId: number, alumnoId: number, evaluacion: Evaluacion, calificacion: number): Observable<NotaDto> {
    return this.http.post<NotaDto>(`${this.url}/cursos/${cursoId}/notas`, { alumnoId, evaluacion, calificacion });
  }

  actualizar(notaId: number, calificacion: number): Observable<NotaDto> {
    return this.http.put<NotaDto>(`${this.url}/notas/${notaId}`, { calificacion });
  }

  eliminar(notaId: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/notas/${notaId}`);
  }

  /**
   * Guarda una evaluación comparando con lo que ya existe:
   * sin nota y con valor → POST; con nota y otro valor → PUT; con nota y vacío → DELETE.
   */
  guardarEvaluacion(cursoId: number, alumnoId: number, evaluacion: Evaluacion,
                    actual: NotaDto | null, nuevoValor: number | null): Observable<unknown> {
    if (actual === null && nuevoValor !== null) {
      return this.crear(cursoId, alumnoId, evaluacion, nuevoValor);
    }
    if (actual !== null && nuevoValor === null) {
      return this.eliminar(actual.id);
    }
    if (actual !== null && nuevoValor !== null && Number(actual.calificacion) !== nuevoValor) {
      return this.actualizar(actual.id, nuevoValor);
    }
    return of(null);
  }

  // Guarda Parcial y Final de un alumno (luego se vuelve a consultar el curso para obtener el promedio)
  guardarFila(cursoId: number, fila: NotasAlumnoDto, parcial: number | null, notaFinal: number | null): Observable<void> {
    return forkJoin([
      this.guardarEvaluacion(cursoId, fila.alumnoId, 'Parcial', fila.parcial, parcial),
      this.guardarEvaluacion(cursoId, fila.alumnoId, 'Final', fila.notaFinal, notaFinal)
    ]).pipe(map(() => undefined));
  }
}
