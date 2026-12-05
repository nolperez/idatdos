import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * AuthGuard: solo deja pasar si hay una sesión vigente.
 * Sin token, o con un token vencido o mal formado, limpia la sesión y envía al login
 * guardando la URL solicitada para volver a ella después de iniciar sesión.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.estaAutenticado()) {
    return true;
  }

  const expirado = auth.tieneTokenGuardado();
  auth.limpiarSesion();
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url, ...(expirado ? { motivo: 'expirado' } : {}) }
  });
};

// Misma regla para cada ruta hija del layout privado
export const authChildGuard: CanActivateChildFn = (route, state) => authGuard(route, state);
