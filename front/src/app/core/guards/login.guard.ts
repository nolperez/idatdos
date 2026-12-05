import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * LoginGuard: si el usuario ya tiene una sesión activa no debe ver el login;
 * se le envía a la vista inicial de su rol.
 */
export const loginGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.estaAutenticado() ? router.parseUrl(auth.rutaInicial()) : true;
};
