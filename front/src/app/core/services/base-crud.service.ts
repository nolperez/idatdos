import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * Servicio base genérico con las operaciones REST (GET, POST, PUT, DELETE y reactivar).
 * Cada entidad hereda de esta clase e indica su recurso y cómo convertir el DTO en su modelo.
 */
export abstract class BaseCrudService<TDto, TModelo, TPayload> {
  protected readonly url: string;

  protected constructor(protected readonly http: HttpClient, recurso: string) {
    this.url = `${environment.apiUrl}/${recurso}`;
  }

  protected abstract mapear(dto: TDto): TModelo;

  listar(): Observable<TModelo[]> {
    return this.http.get<TDto[]>(this.url).pipe(map((lista) => lista.map((dto) => this.mapear(dto))));
  }

  obtener(id: number): Observable<TModelo> {
    return this.http.get<TDto>(`${this.url}/${id}`).pipe(map((dto) => this.mapear(dto)));
  }

  crear(datos: TPayload): Observable<TModelo> {
    return this.http.post<TDto>(this.url, datos).pipe(map((dto) => this.mapear(dto)));
  }

  actualizar(id: number, datos: TPayload): Observable<TModelo> {
    return this.http.put<TDto>(`${this.url}/${id}`, datos).pipe(map((dto) => this.mapear(dto)));
  }

  // DELETE no borra el registro: la API lo desactiva (estado = 0)
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  reactivar(id: number): Observable<TModelo> {
    return this.http.patch<TDto>(`${this.url}/${id}/reactivar`, {}).pipe(map((dto) => this.mapear(dto)));
  }
}
