import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { cambiosPendientesGuard } from '../core/guards/cambios-pendientes.guard';
import { UsuarioListaComponent } from './usuario-lista/usuario-lista.component';
import { UsuarioDetalleComponent } from './usuario-detalle/usuario-detalle.component';
import { UsuarioFormComponent } from './usuario-form/usuario-form.component';

// Todo el módulo es exclusivo del administrador: el RoleGuard se aplica en el enrutamiento raíz
const routes: Routes = [
  { path: '', title: 'Usuarios', component: UsuarioListaComponent },
  { path: 'nuevo', title: 'Nuevo usuario', component: UsuarioFormComponent, canDeactivate: [cambiosPendientesGuard] },
  { path: ':id', title: 'Detalle del usuario', component: UsuarioDetalleComponent },
  { path: ':id/editar', title: 'Editar usuario', component: UsuarioFormComponent, canDeactivate: [cambiosPendientesGuard] }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UsuariosRoutingModule {}
