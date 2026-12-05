import { NgModule } from '@angular/core';
import { SharedModule } from '../shared/shared.module';
import { NoEncontradoComponent } from './no-encontrado/no-encontrado.component';
import { AccesoDenegadoComponent } from './acceso-denegado/acceso-denegado.component';

// Vistas informativas: 404 y acceso denegado por rol
@NgModule({
  declarations: [NoEncontradoComponent, AccesoDenegadoComponent],
  imports: [SharedModule]
})
export class ErroresModule {}
