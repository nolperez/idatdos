import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { loginGuard } from '../../core/guards/login.guard';
import { RegistroComponent } from './registro.component';

// Ruta pública /registro (lazy). Con sesión activa, LoginGuard lleva al panel del rol
const routes: Routes = [{ path: '', component: RegistroComponent, canActivate: [loginGuard] }];

@NgModule({
  declarations: [RegistroComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class RegistroModule {}
