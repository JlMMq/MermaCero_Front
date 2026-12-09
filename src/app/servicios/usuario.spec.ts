import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { UsuarioRequest } from '../modelos/usuario-request';
import { UsuarioService } from './usuario';

describe('UsuarioService', () => {
  const url = `${environment.apiUrl}/usuarios`;
  const solicitud: UsuarioRequest = {
    nombre: 'Luis Quispe',
    email: 'cocina1@restaurante.pe',
    password: 'clave-segura-1',
    rol: 'COCINERO',
    activo: true
  };
  let servicio: UsuarioService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(UsuarioService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe listar los usuarios con GET a /usuarios', () => {
    servicio.listar().subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });

  it('debe registrar un usuario con POST a /usuarios y el cuerpo recibido', () => {
    servicio.registrar(solicitud).subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush({});
  });

  it('debe actualizar un usuario con PUT a /usuarios/{id} y el cuerpo recibido', () => {
    servicio.actualizar(5, solicitud).subscribe();

    const peticion = http.expectOne(`${url}/5`);
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush({});
  });

  it('debe enviar la actualización sin contraseña cuando no se indica', () => {
    const { password: _omitida, ...sinContrasena } = solicitud;

    servicio.actualizar(5, sinContrasena).subscribe();

    const peticion = http.expectOne(`${url}/5`);
    expect('password' in peticion.request.body).toBeFalse();
    peticion.flush({});
  });
});
