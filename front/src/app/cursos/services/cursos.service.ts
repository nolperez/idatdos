import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { BaseCrudService } from '../../core/services/base-crud.service';
import { Curso, CursoDto, CursoPayload } from '../../core/models/curso.model';

// GET / POST / PUT / DELETE (desactivar) y reactivar sobre /api/cursos
@Injectable({ providedIn: 'root' })
export class CursosService extends BaseCrudService<CursoDto, Curso, CursoPayload> {
  constructor(http: HttpClient) {
    super(http, 'cursos');
  }

  protected mapear(dto: CursoDto): Curso {
    return Curso.desdeApi(dto);
  }

  listarPorSeccion(seccionId: number): Observable<Curso[]> {
    const params = new HttpParams().set('seccionId', seccionId);
    return this.http.get<CursoDto[]>(this.url, { params }).pipe(map((lista) => lista.map((dto) => this.mapear(dto))));
  }
}
