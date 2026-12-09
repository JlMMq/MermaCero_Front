import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { MermaService } from './merma';

describe('MermaService', () => {
  const url = `${environment.apiUrl}/mermas`;
  let servicio: MermaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(MermaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe registrar una merma con POST a /mermas y el cuerpo recibido', () => {
    servicio.registrar({ loteId: 142, cantidad: 6, motivo: 'VENCIMIENTO' }).subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual({ loteId: 142, cantidad: 6, motivo: 'VENCIMIENTO' });
    peticion.flush({});
  });

  it('debe listar las mermas de una fecha con GET a /mermas?fecha=', () => {
    servicio.listarPorFecha('2026-11-22').subscribe();

    const peticion = http.expectOne(`${url}?fecha=2026-11-22`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });
});
