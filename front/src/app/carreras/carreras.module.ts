import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { cambiosPendientesGuard } from '../core/guards/cambios-pendientes.guard';
import { CarreraListaComponent } from './carrera-lista/carrera-lista.component';
import { CarreraFormComponent } from './carrera-form/carrera-form.component';

// Módulo de carreras (lazy). El acceso de solo administrador se valida en el enrutamiento raíz
const routes: Routes = [
  { path: '', title: 'Carreras', component: CarreraListaComponent },
  { path: 'nueva', title: 'Nueva carrera', component: CarreraFormComponent, canDeactivate: [cambiosPendientesGuard] },
  { path: ':id/editar', title: 'Editar carrera', component: CarreraFormComponent, canDeactivate: [cambiosPendientesGuard] }
];

@NgModule({
  declarations: [CarreraListaComponent, CarreraFormComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class CarrerasModule {}
