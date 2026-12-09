import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { environment } from '../../../environments/environment';
import { AuthService } from '../autenticacion/auth';

export const jwtInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const token = inject(AuthService).obtenerToken();
  const esApiPropia = peticion.url.startsWith(environment.apiUrl);
  const esLogin = peticion.url === `${environment.apiUrl}/auth/login`;

  if (!token || !esApiPropia || esLogin) {
    return siguiente(peticion);
  }

  return siguiente(peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
