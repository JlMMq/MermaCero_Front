import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { AuthResponse } from '../../modelos/auth-response';
import { AuthService } from './auth';

describe('AuthService', () => {
  const respuesta: AuthResponse = {
    token: 'token-123',
    tipo: 'Bearer',
    email: 'admin@restaurante.pe',
    nombre: 'Administrador',
    rol: 'ADMINISTRADOR'
  };

  function crearServicio(): { servicio: AuthService; http: HttpTestingController } {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    return {
      servicio: TestBed.inject(AuthService),
      http: TestBed.inject(HttpTestingController)
    };
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('debe enviar las credenciales por POST a /auth/login', () => {
    const { servicio, http } = crearServicio();

    servicio.iniciarSesion({ email: 'admin@restaurante.pe', password: 'secreto' }).subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual({ email: 'admin@restaurante.pe', password: 'secreto' });
    peticion.flush(respuesta);
  });

  it('debe guardar el token y el usuario al iniciar sesión', () => {
    const { servicio, http } = crearServicio();

    servicio.iniciarSesion({ email: 'admin@restaurante.pe', password: 'secreto' }).subscribe();
    http.expectOne(`${environment.apiUrl}/auth/login`).flush(respuesta);

    expect(servicio.obtenerToken()).toBe('token-123');
    expect(servicio.usuarioActual()).toEqual({
      email: 'admin@restaurante.pe',
      nombre: 'Administrador',
      rol: 'ADMINISTRADOR'
    });
    expect(servicio.autenticado()).toBeTrue();
  });

  it('no debe guardar la contraseña', () => {
    const { servicio, http } = crearServicio();

    servicio.iniciarSesion({ email: 'admin@restaurante.pe', password: 'secreto' }).subscribe();
    http.expectOne(`${environment.apiUrl}/auth/login`).flush(respuesta);

    const guardado = JSON.stringify(localStorage);
    expect(guardado).not.toContain('secreto');
  });

  it('debe limpiar la sesión al cerrar sesión', () => {
    const { servicio, http } = crearServicio();
    servicio.iniciarSesion({ email: 'admin@restaurante.pe', password: 'secreto' }).subscribe();
    http.expectOne(`${environment.apiUrl}/auth/login`).flush(respuesta);

    servicio.cerrarSesion();

    expect(servicio.obtenerToken()).toBeNull();
    expect(servicio.usuarioActual()).toBeNull();
    expect(servicio.autenticado()).toBeFalse();
  });

  it('debe restaurar la sesión guardada al crearse', () => {
    localStorage.setItem('mermacero.token', 'token-123');
    localStorage.setItem(
      'mermacero.usuario',
      JSON.stringify({ email: 'caja@restaurante.pe', nombre: 'Cajero', rol: 'CAJERO' })
    );

    const { servicio } = crearServicio();

    expect(servicio.usuarioActual()?.rol).toBe('CAJERO');
  });

  it('debe ignorar un usuario guardado con formato inválido', () => {
    localStorage.setItem('mermacero.token', 'token-123');
    localStorage.setItem('mermacero.usuario', '{no es json');

    const { servicio } = crearServicio();

    expect(servicio.usuarioActual()).toBeNull();
  });

  it('debe devolver la ruta inicial de cada rol', () => {
    const { servicio } = crearServicio();

    expect(servicio.rutaInicial('ADMINISTRADOR')).toBe('/inicio');
    expect(servicio.rutaInicial('CAJERO')).toBe('/caja');
    expect(servicio.rutaInicial('COCINERO')).toBe('/mermas');
  });
});
