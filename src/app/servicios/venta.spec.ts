import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { OMITIR_AVISO_422 } from '../core/interceptores/contexto-http';
import { VentaRequest } from '../modelos/venta-request';
import { VentaService } from './venta';

describe('VentaService', () => {
  const url = `${environment.apiUrl}/ventas`;
  const solicitud: VentaRequest = {
    detalles: [
      { platoId: 1, cantidad: 2 },
      { platoId: 4, cantidad: 1 }
    ]
  };
  let servicio: VentaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(VentaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe registrar una venta con POST a /ventas y el cuerpo recibido', () => {
    servicio.registrar(solicitud).subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush({});
  });

  it('debe pedir al interceptor que omita el aviso del 422 al registrar', () => {
    servicio.registrar(solicitud).subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.context.get(OMITIR_AVISO_422)).toBeTrue();
    peticion.flush({});
  });

  it('debe anular una venta con PATCH a /ventas/{id}/anular y el motivo', () => {
    servicio.anular(7, 'Error en la cantidad del plato').subscribe();

    const peticion = http.expectOne(`${url}/7/anular`);
    expect(peticion.request.method).toBe('PATCH');
    expect(peticion.request.body).toEqual({ motivo: 'Error en la cantidad del plato' });
    expect(peticion.request.context.get(OMITIR_AVISO_422)).toBeFalse();
    peticion.flush({});
  });

  it('debe listar las ventas de una fecha con GET a /ventas?fecha=', () => {
    servicio.listarPorFecha('2026-11-22').subscribe();

    const peticion = http.expectOne(`${url}?fecha=2026-11-22`);
    expect(peticion.request.method).toBe('GET');
    expect(peticion.request.context.get(OMITIR_AVISO_422)).toBeFalse();
    peticion.flush([]);
  });
});
