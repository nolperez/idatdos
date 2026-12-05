import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { loginGuard } from '../core/guards/login.guard';
import { LoginComponent } from './login/login.component';

const routes: Routes = [{ path: '', component: LoginComponent, canActivate: [loginGuard] }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuthRoutingModule {}
