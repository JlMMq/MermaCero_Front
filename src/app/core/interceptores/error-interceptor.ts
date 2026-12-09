import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ErrorResponse } from '../../modelos/error-response';
import { AuthService } from '../autenticacion/auth';
import { OMITIR_AVISO_422 } from './contexto-http';

const MENSAJE_SIN_PERMISOS = 'No tienes permisos para esta operación.';
const MENSAJE_SIN_CONEXION = 'No se pudo conectar con el servidor.';
const MENSAJE_GENERICO = 'Ocurrió un error inesperado.';

export const errorInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);
  const esLogin = peticion.url === `${environment.apiUrl}/auth/login`;
  const omitirAviso422 = peticion.context.get(OMITIR_AVISO_422);

  return siguiente(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (esLogin && error.status !== 0) {
        return throwError(() => error);
      }

      if (error.status === 422 && omitirAviso422) {
        return throwError(() => error);
      }

      if (error.status === 401) {
        authService.cerrarSesion();
        router.navigate(['/login']);
      }

      snackBar.open(obtenerMensaje(error), 'Cerrar', { duration: 5000 });
      return throwError(() => error);
    })
  );
};

function obtenerMensaje(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return MENSAJE_SIN_CONEXION;
  }
  if (error.status === 403) {
    return MENSAJE_SIN_PERMISOS;
  }
  const cuerpo = error.error as Partial<ErrorResponse> | null;
  return cuerpo?.mensaje ?? MENSAJE_GENERICO;
}
