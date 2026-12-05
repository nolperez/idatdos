import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseCrudService } from '../../core/services/base-crud.service';
import { CarreraDto, CarreraPayload } from '../../core/models/academico.model';

// CRUD de /api/carreras
@Injectable({ providedIn: 'root' })
export class CarrerasService extends BaseCrudService<CarreraDto, CarreraDto, CarreraPayload> {
  constructor(http: HttpClient) {
    super(http, 'carreras');
  }

  protected mapear(dto: CarreraDto): CarreraDto {
    return dto;
  }
}
