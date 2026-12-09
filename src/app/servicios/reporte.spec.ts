import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { ReporteService } from './reporte';

describe('ReporteService', () => {
  const url = `${environment.apiUrl}/reportes/mermas`;
  let servicio: ReporteService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(ReporteService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe pedir el reporte con GET a /reportes/mermas?desde=&hasta=', () => {
    servicio.mermas('2026-11-01', '2026-11-22').subscribe();

    const peticion = http.expectOne(`${url}?desde=2026-11-01&hasta=2026-11-22`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush({});
  });

  it('debe pedir el resumen del mes con GET a /reportes/mermas/mes-actual', () => {
    servicio.resumenMermasMesActual().subscribe();

    const peticion = http.expectOne(`${url}/mes-actual`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush({});
  });
});
