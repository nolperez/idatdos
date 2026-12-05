import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authChildGuard, authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { AccesoDenegadoComponent } from './errores/acceso-denegado/acceso-denegado.component';
import { NoEncontradoComponent } from './errores/no-encontrado/no-encontrado.component';

/**
 * Enrutamiento raíz (forRoot). Cada módulo funcional registra sus propias rutas con forChild
 * y se carga de forma diferida (lazy loading) con loadChildren.
 */
const routes: Routes = [
  // Rutas públicas
  {
    path: 'login',
    title: 'Iniciar sesión',
    loadChildren: () => import('./auth/auth.module').then((m) => m.AuthModule)
  },
  // Ruta pública de registro (solo alumnos)
  {
    path: 'registro',
    title: 'Crear cuenta',
    loadChildren: () => import('./auth/registro/registro.module').then((m) => m.RegistroModule)
  },
  // Layout privado con rutas hijas, protegido por AuthGuard
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () => import('./dashboard/dashboard.module').then((m) => m.DashboardModule)
      },
      {
        path: 'cursos',
        loadChildren: () => import('./cursos/cursos.module').then((m) => m.CursosModule)
      },
      {
        path: 'carreras',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadChildren: () => import('./carreras/carreras.module').then((m) => m.CarrerasModule)
      },
      {
        path: 'secciones',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadChildren: () => import('./secciones/secciones.module').then((m) => m.SeccionesModule)
      },
      {
        path: 'usuarios',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadChildren: () => import('./usuarios/usuarios.module').then((m) => m.UsuariosModule)
      },
      { path: 'acceso-denegado', title: 'Acceso denegado', component: AccesoDenegadoComponent }
    ]
  },
  // Ruta comodín: cualquier URL inexistente muestra la vista 404
  { path: '**', title: 'Página no encontrada', component: NoEncontradoComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
