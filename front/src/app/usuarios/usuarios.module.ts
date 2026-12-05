import { NgModule } from '@angular/core';
import { SharedModule } from '../shared/shared.module';
import { UsuariosRoutingModule } from './usuarios-routing.module';
import { UsuarioListaComponent } from './usuario-lista/usuario-lista.component';
import { UsuarioDetalleComponent } from './usuario-detalle/usuario-detalle.component';
import { UsuarioFormComponent } from './usuario-form/usuario-form.component';

@NgModule({
  declarations: [UsuarioListaComponent, UsuarioDetalleComponent, UsuarioFormComponent],
  imports: [SharedModule, UsuariosRoutingModule]
})
export class UsuariosModule {}
