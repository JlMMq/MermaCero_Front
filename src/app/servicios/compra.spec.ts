import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { CompraRequest } from '../modelos/compra-request';
import { CompraService } from './compra';

describe('CompraService', () => {
  const url = `${environment.apiUrl}/compras`;
  const solicitud: CompraRequest = {
    proveedorId: 3,
    fecha: '2026-11-22',
    lotes: [
      { insumoId: 1, cantidad: 20, costoUnitario: 9.5, fechaVencimiento: '2026-11-28' },
      { insumoId: 1, cantidad: 5, costoUnitario: 9.7, fechaVencimiento: '2026-12-05' }
    ]
  };
  let servicio: CompraService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(CompraService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe registrar una compra con POST a /compras y el cuerpo recibido', () => {
    servicio.registrar(solicitud).subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush({});
  });

  it('no debe enviar el usuario en el cuerpo de la compra', () => {
    servicio.registrar(solicitud).subscribe();

    const peticion = http.expectOne(url);
    expect(Object.keys(peticion.request.body)).toEqual(['proveedorId', 'fecha', 'lotes']);
    peticion.flush({});
  });
});
