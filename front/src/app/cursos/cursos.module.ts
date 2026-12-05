import { NgModule } from '@angular/core';
import { SharedModule } from '../shared/shared.module';
import { CursosRoutingModule } from './cursos-routing.module';
import { CursoListaComponent } from './curso-lista/curso-lista.component';
import { CursoDetalleComponent } from './curso-detalle/curso-detalle.component';
import { CursoFormComponent } from './curso-form/curso-form.component';
import { CursoNotasComponent } from './curso-notas/curso-notas.component';

@NgModule({
  declarations: [CursoListaComponent, CursoDetalleComponent, CursoFormComponent, CursoNotasComponent],
  imports: [SharedModule, CursosRoutingModule]
})
export class CursosModule {}
