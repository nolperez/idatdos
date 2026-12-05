import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { roleGuard } from '../core/guards/role.guard';
import { cambiosPendientesGuard } from '../core/guards/cambios-pendientes.guard';
import { CursoListaComponent } from './curso-lista/curso-lista.component';
import { CursoDetalleComponent } from './curso-detalle/curso-detalle.component';
import { CursoFormComponent } from './curso-form/curso-form.component';
import { CursoNotasComponent } from './curso-notas/curso-notas.component';

// Solo el administrador crea o edita cursos; las notas las gestionan admin (matrícula) y profesor (calificaciones)
const SOLO_ADMIN = { roles: ['admin'] };
const GESTION_NOTAS = { roles: ['admin', 'profesor'] };

// Rutas del módulo de cursos (todas cuelgan de /cursos)
const routes: Routes = [
  { path: '', title: 'Cursos', component: CursoListaComponent },
  {
    path: 'nuevo', title: 'Nuevo curso', component: CursoFormComponent,
    canActivate: [roleGuard], canDeactivate: [cambiosPendientesGuard], data: SOLO_ADMIN
  },
  { path: ':id', title: 'Detalle del curso', component: CursoDetalleComponent },
  {
    path: ':id/editar', title: 'Editar curso', component: CursoFormComponent,
    canActivate: [roleGuard], canDeactivate: [cambiosPendientesGuard], data: SOLO_ADMIN
  },
  {
    path: ':id/notas', title: 'Estudiantes y notas', component: CursoNotasComponent,
    canActivate: [roleGuard], canDeactivate: [cambiosPendientesGuard], data: GESTION_NOTAS
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CursosRoutingModule {}
