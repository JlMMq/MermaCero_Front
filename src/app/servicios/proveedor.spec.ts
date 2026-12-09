import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { ProveedorRequest } from '../modelos/proveedor-request';
import { ProveedorService } from './proveedor';

describe('ProveedorService', () => {
  const url = `${environment.apiUrl}/proveedores`;
  const solicitud: ProveedorRequest = {
    ruc: '20512345678',
    razonSocial: 'Distribuidora Lima SAC',
    telefono: null,
    email: 'ventas@distribuidora.pe'
  };
  let servicio: ProveedorService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(ProveedorService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe listar los proveedores con GET a /proveedores', () => {
    servicio.listar().subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });

  it('debe registrar un proveedor con POST a /proveedores y el cuerpo recibido', () => {
    servicio.registrar(solicitud).subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush({});
  });
});
