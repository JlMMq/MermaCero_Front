import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { PlatoRequest } from '../modelos/plato-request';
import { RecetaRequest } from '../modelos/receta-request';
import { PlatoService } from './plato';

describe('PlatoService', () => {
  const url = `${environment.apiUrl}/platos`;
  const solicitud: PlatoRequest = { nombre: 'Ají de gallina', categoria: 'Fondos', precioVenta: 28 };
  let servicio: PlatoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(PlatoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe listar los platos con GET a /platos', () => {
    servicio.listar().subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });

  it('debe buscar un plato con GET a /platos/{id}', () => {
    servicio.buscarPorId(4).subscribe();

    const peticion = http.expectOne(`${url}/4`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush({});
  });

  it('debe registrar un plato con POST a /platos y el cuerpo recibido', () => {
    servicio.registrar(solicitud).subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush({});
  });

  it('debe guardar la receta con PUT a /platos/{id}/receta y el cuerpo recibido', () => {
    const receta: RecetaRequest = {
      detalles: [
        { insumoId: 1, cantidad: 0.2 },
        { insumoId: 2, cantidad: 0.05 }
      ]
    };

    servicio.guardarReceta(4, receta).subscribe();

    const peticion = http.expectOne(`${url}/4/receta`);
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual(receta);
    peticion.flush({});
  });

  it('debe obtener el costo con GET a /platos/{id}/costo', () => {
    servicio.obtenerCosto(4).subscribe();

    const peticion = http.expectOne(`${url}/4/costo`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush({});
  });

  it('debe actualizar un plato con PUT a /platos/{id} y el cuerpo recibido', () => {
    servicio.actualizar(4, solicitud).subscribe();

    const peticion = http.expectOne(`${url}/4`);
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush({});
  });
});
