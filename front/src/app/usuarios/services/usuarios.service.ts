import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseCrudService } from '../../core/services/base-crud.service';
import { Usuario, UsuarioDto, UsuarioPayload } from '../../core/models/usuario.model';

// GET / POST / PUT / DELETE (desactivar) y reactivar sobre /api/usuarios (solo administrador)
@Injectable({ providedIn: 'root' })
export class UsuariosService extends BaseCrudService<UsuarioDto, Usuario, UsuarioPayload> {
  constructor(http: HttpClient) {
    super(http, 'usuarios');
  }

  protected mapear(dto: UsuarioDto): Usuario {
    return Usuario.desdeApi(dto);
  }
}
