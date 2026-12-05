import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OpcionDto } from '../models/academico.model';

// Listas para los selectores de los formularios del administrador
@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly url = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  docentes(): Observable<OpcionDto[]> {
    return this.http.get<OpcionDto[]>(`${this.url}/docentes`);
  }

  alumnos(): Observable<OpcionDto[]> {
    return this.http.get<OpcionDto[]>(`${this.url}/alumnos`);
  }
}
