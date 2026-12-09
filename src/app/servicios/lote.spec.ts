import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { LoteService } from './lote';

describe('LoteService', () => {
  let servicio: LoteService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(LoteService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe pedir los lotes por vencer con GET a /lotes/por-vencer?dias=', () => {
    servicio.porVencer(7).subscribe();

    const peticion = http.expectOne(`${environment.apiUrl}/lotes/por-vencer?dias=7`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });
});
