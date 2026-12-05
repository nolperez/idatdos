import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseCrudService } from '../../core/services/base-crud.service';
import { MatriculaDto, SeccionDto, SeccionPayload } from '../../core/models/academico.model';

// CRUD de /api/secciones y matrículas de cada sección
@Injectable({ providedIn: 'root' })
export class SeccionesService extends BaseCrudService<SeccionDto, SeccionDto, SeccionPayload> {
  constructor(http: HttpClient) {
    super(http, 'secciones');
  }

  protected mapear(dto: SeccionDto): SeccionDto {
    return dto;
  }

  matriculas(seccionId: number): Observable<MatriculaDto[]> {
    return this.http.get<MatriculaDto[]>(`${this.url}/${seccionId}/matriculas`);
  }

  // El tipo de matrícula (regular, repitencia o refuerzo) lo decide la API
  matricular(seccionId: number, alumnoId: number): Observable<MatriculaDto> {
    return this.http.post<MatriculaDto>(`${this.url}/${seccionId}/matriculas`, { alumnoId });
  }

  // Retirar desactiva la matrícula; las notas se conservan
  retirar(matriculaId: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/matriculas/${matriculaId}`);
  }
}
