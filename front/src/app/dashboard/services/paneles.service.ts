import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AvanceDto, MiCursoDto } from '../../core/models/academico.model';
import { Curso, CursoDto } from '../../core/models/curso.model';

export interface CursoDocente {
  curso: Curso;
  alumnos: number;
  calificados: number;
}

// Vistas propias del docente (/api/docente) y del estudiante (/api/alumno)
@Injectable({ providedIn: 'root' })
export class PanelesService {
  private readonly url = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  cursosDelDocente(): Observable<CursoDocente[]> {
    return this.http
      .get<{ curso: CursoDto; alumnos: number; calificados: number }[]>(`${this.url}/docente/cursos`)
      .pipe(map((lista) => lista.map((x) => ({ ...x, curso: Curso.desdeApi(x.curso) }))));
  }

  misCursos(): Observable<MiCursoDto[]> {
    return this.http.get<MiCursoDto[]>(`${this.url}/alumno/cursos`);
  }

  miAvance(): Observable<AvanceDto> {
    return this.http.get<AvanceDto>(`${this.url}/alumno/avance`);
  }
}
