import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '../models/rol.model';
import { AuthService } from '../services/auth.service';

/**
 * RoleGuard: compara el rol de la sesión con los roles permitidos en `data.roles` de la ruta.
 * Se ejecuta en cada navegación, incluso si la URL se escribe directamente en el navegador.
 * Si el rol no está permitido redirige a la vista informativa /acceso-denegado.
 */
export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const rolesPermitidos = route.data['roles'] as Rol[] | undefined;

  if (!rolesPermitidos || auth.tieneRol(rolesPermitidos)) {
    return true;
  }

  return router.createUrlTree(['/acceso-denegado'], { queryParams: { ruta: state.url } });
};
