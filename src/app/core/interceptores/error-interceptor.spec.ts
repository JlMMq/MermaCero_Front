import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { AuthService } from '../autenticacion/auth';
import { OMITIR_AVISO_422 } from './contexto-http';
import { errorInterceptor } from './error-interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let controlador: HttpTestingController;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['cerrarSesion']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    snackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
        { provide: MatSnackBar, useValue: snackBar }
      ]
    });
    http = TestBed.inject(HttpClient);
    controlador = TestBed.inject(HttpTestingController);
  });

  function fallar(url: string, estado: number, cuerpo: object): void {
    http.get(url).subscribe({ error: () => undefined });
    controlador.expectOne(url).flush(cuerpo, { status: estado, statusText: 'Error' });
  }

  it('debe mostrar el mensaje que envía el backend', () => {
    fallar(`${environment.apiUrl}/insumos`, 400, {
      fechaHora: '2026-12-09T10:00:00',
      estado: 400,
      error: 'Bad Request',
      mensaje: 'El stock mínimo debe ser mayor que 0'
    });

    expect(snackBar.open).toHaveBeenCalledWith(
      'El stock mínimo debe ser mayor que 0',
      'Cerrar',
      jasmine.any(Object)
    );
  });

  it('debe cerrar la sesión y redirigir a /login ante un 401', () => {
    fallar(`${environment.apiUrl}/insumos`, 401, { mensaje: 'Sesión vencida' });

    expect(authService.cerrarSesion).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('debe avisar que no tiene permisos ante un 403', () => {
    fallar(`${environment.apiUrl}/usuarios`, 403, { mensaje: 'Acceso denegado' });

    expect(snackBar.open).toHaveBeenCalledWith(
      'No tienes permisos para esta operación.',
      'Cerrar',
      jasmine.any(Object)
    );
    expect(authService.cerrarSesion).not.toHaveBeenCalled();
  });

  it('debe avisar que no hay conexión cuando el servidor no responde', () => {
    const url = `${environment.apiUrl}/insumos`;
    http.get(url).subscribe({ error: () => undefined });
    controlador.expectOne(url).error(new ProgressEvent('error'));

    expect(snackBar.open).toHaveBeenCalledWith(
      'No se pudo conectar con el servidor.',
      'Cerrar',
      jasmine.any(Object)
    );
  });

  it('no debe mostrar aviso ni redirigir cuando falla el login con credenciales incorrectas', () => {
    fallar(`${environment.apiUrl}/auth/login`, 401, { mensaje: 'Credenciales incorrectas' });

    expect(snackBar.open).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(authService.cerrarSesion).not.toHaveBeenCalled();
  });

  describe('con el aviso del 422 omitido', () => {
    function fallarOmitiendo(estado: number): void {
      const url = `${environment.apiUrl}/ventas`;
      const contexto = new HttpContext().set(OMITIR_AVISO_422, true);
      http.post(url, {}, { context: contexto }).subscribe({ error: () => undefined });
      controlador
        .expectOne(url)
        .flush({ mensaje: 'Stock insuficiente' }, { status: estado, statusText: 'Error' });
    }

    it('no debe mostrar el snackbar ante un 422', () => {
      fallarOmitiendo(422);

      expect(snackBar.open).not.toHaveBeenCalled();
      expect(authService.cerrarSesion).not.toHaveBeenCalled();
    });

    it('debe seguir mostrando el snackbar ante otros errores', () => {
      fallarOmitiendo(400);

      expect(snackBar.open).toHaveBeenCalledWith('Stock insuficiente', 'Cerrar', jasmine.any(Object));
    });

    it('debe seguir cerrando la sesión ante un 401', () => {
      fallarOmitiendo(401);

      expect(authService.cerrarSesion).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  it('debe mostrar el snackbar ante un 422 cuando no se pidió omitirlo', () => {
    fallar(`${environment.apiUrl}/insumos/3`, 422, { mensaje: 'No se puede eliminar el insumo.' });

    expect(snackBar.open).toHaveBeenCalledWith(
      'No se puede eliminar el insumo.',
      'Cerrar',
      jasmine.any(Object)
    );
  });

  it('debe mostrar el mensaje genérico cuando el cuerpo del error no trae mensaje', () => {
    http.get(`${environment.apiUrl}/insumos`).subscribe({ error: () => undefined });
    controlador
      .expectOne(`${environment.apiUrl}/insumos`)
      .flush(null, { status: 500, statusText: 'Error' });

    expect(snackBar.open).toHaveBeenCalledWith('Ocurrió un error inesperado.', 'Cerrar', {
      duration: 5000
    });
  });
});
