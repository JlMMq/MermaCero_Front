import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { AuthService } from '../autenticacion/auth';
import { jwtInterceptor } from './jwt-interceptor';

describe('jwtInterceptor', () => {
  let http: HttpClient;
  let controlador: HttpTestingController;
  let token: string | null;

  beforeEach(() => {
    token = null;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { obtenerToken: () => token } }
      ]
    });
    http = TestBed.inject(HttpClient);
    controlador = TestBed.inject(HttpTestingController);
  });

  it('debe agregar el token cuando el usuario inició sesión', () => {
    token = 'token-123';

    http.get(`${environment.apiUrl}/insumos`).subscribe();

    const peticion = controlador.expectOne(`${environment.apiUrl}/insumos`);
    expect(peticion.request.headers.get('Authorization')).toBe('Bearer token-123');
    peticion.flush([]);
  });

  it('no debe agregar el token cuando no hay sesión', () => {
    http.get(`${environment.apiUrl}/insumos`).subscribe();

    const peticion = controlador.expectOne(`${environment.apiUrl}/insumos`);
    expect(peticion.request.headers.has('Authorization')).toBeFalse();
    peticion.flush([]);
  });

  it('no debe agregar el token a la petición de login', () => {
    token = 'token-123';

    http.post(`${environment.apiUrl}/auth/login`, {}).subscribe();

    const peticion = controlador.expectOne(`${environment.apiUrl}/auth/login`);
    expect(peticion.request.headers.has('Authorization')).toBeFalse();
    peticion.flush({});
  });

  it('no debe agregar el token a peticiones hacia otros orígenes', () => {
    token = 'token-123';

    http.get('https://otro-sitio.com/datos').subscribe();

    const peticion = controlador.expectOne('https://otro-sitio.com/datos');
    expect(peticion.request.headers.has('Authorization')).toBeFalse();
    peticion.flush({});
  });
});
