import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Rol } from '../../modelos/rol';
import { AuthService } from './auth';

export const rolGuard: CanActivateFn = (ruta) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const usuario = authService.usuarioActual();

  if (!usuario) {
    return router.createUrlTree(['/login']);
  }

  const rolesPermitidos = (ruta.data['roles'] as Rol[] | undefined) ?? [];
  if (rolesPermitidos.includes(usuario.rol)) {
    return true;
  }

  return router.createUrlTree([authService.rutaInicial(usuario.rol)]);
};
