import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { InsumoRequest } from '../modelos/insumo-request';
import { InsumoService } from './insumo';

describe('InsumoService', () => {
  const url = `${environment.apiUrl}/insumos`;
  const solicitud: InsumoRequest = {
    nombre: 'Papa amarilla',
    unidadMedida: 'KG',
    categoria: 'Verduras',
    stockMinimo: 15
  };
  let servicio: InsumoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(InsumoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe pedir las alertas de stock con GET a /insumos/alertas-stock', () => {
    servicio.alertasStock().subscribe();

    const peticion = http.expectOne(`${url}/alertas-stock`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });

  it('debe listar los insumos con GET a /insumos', () => {
    servicio.listar().subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });

  it('debe buscar un insumo con GET a /insumos/{id}', () => {
    servicio.buscarPorId(7).subscribe();

    const peticion = http.expectOne(`${url}/7`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush({});
  });

  it('debe registrar un insumo con POST a /insumos y el cuerpo recibido', () => {
    servicio.registrar(solicitud).subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush({});
  });

  it('debe actualizar un insumo con PUT a /insumos/{id} y el cuerpo recibido', () => {
    servicio.actualizar(7, solicitud).subscribe();

    const peticion = http.expectOne(`${url}/7`);
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush({});
  });

  it('debe eliminar un insumo con DELETE a /insumos/{id}', () => {
    servicio.eliminar(7).subscribe();

    const peticion = http.expectOne(`${url}/7`);
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush(null, { status: 204, statusText: 'No Content' });
  });
});
