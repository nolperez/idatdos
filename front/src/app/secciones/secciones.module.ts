import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { cambiosPendientesGuard } from '../core/guards/cambios-pendientes.guard';
import { SeccionListaComponent } from './seccion-lista/seccion-lista.component';
import { SeccionFormComponent } from './seccion-form/seccion-form.component';
import { SeccionDetalleComponent } from './seccion-detalle/seccion-detalle.component';

// Módulo de secciones (lazy): ciclos por periodo, grupos de refuerzo y sus matrículas
const routes: Routes = [
  { path: '', title: 'Secciones', component: SeccionListaComponent },
  { path: 'nueva', title: 'Nueva sección', component: SeccionFormComponent, canDeactivate: [cambiosPendientesGuard] },
  { path: ':id', title: 'Detalle de la sección', component: SeccionDetalleComponent },
  { path: ':id/editar', title: 'Editar sección', component: SeccionFormComponent, canDeactivate: [cambiosPendientesGuard] }
];

@NgModule({
  declarations: [SeccionListaComponent, SeccionFormComponent, SeccionDetalleComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class SeccionesModule {}
