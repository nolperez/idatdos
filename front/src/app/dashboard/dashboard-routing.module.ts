import { NgModule, inject } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { roleGuard } from '../core/guards/role.guard';
import { AuthService } from '../core/services/auth.service';
import { DashboardComponent } from './dashboard.component';

/**
 * /dashboard redirige automáticamente al panel del rol de la sesión.
 * Cada panel es un componente que se descarga solo cuando se necesita (loadComponent)
 * y está protegido por RoleGuard.
 */
const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: () => inject(AuthService).rutaInicial() },
      {
        path: 'admin',
        title: 'Panel de administración',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./paneles/panel-admin.component').then((m) => m.PanelAdminComponent)
      },
      {
        path: 'profesor',
        title: 'Panel del profesor',
        canActivate: [roleGuard],
        data: { roles: ['profesor'] },
        loadComponent: () => import('./paneles/panel-profesor.component').then((m) => m.PanelProfesorComponent)
      },
      {
        path: 'estudiante',
        title: 'Mi panel',
        canActivate: [roleGuard],
        data: { roles: ['estudiante'] },
        loadComponent: () => import('./paneles/panel-estudiante.component').then((m) => m.PanelEstudianteComponent)
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule {}
