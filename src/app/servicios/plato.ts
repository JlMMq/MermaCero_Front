import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { CostoPlatoResponse } from '../modelos/costo-plato-response';
import { PlatoRequest } from '../modelos/plato-request';
import { PlatoResponse } from '../modelos/plato-response';
import { RecetaRequest } from '../modelos/receta-request';

@Injectable({ providedIn: 'root' })
export class PlatoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/platos`;

  listar(): Observable<PlatoResponse[]> {
    return this.http.get<PlatoResponse[]>(this.url);
  }

  buscarPorId(id: number): Observable<PlatoResponse> {
    return this.http.get<PlatoResponse>(`${this.url}/${id}`);
  }

  registrar(plato: PlatoRequest): Observable<PlatoResponse> {
    return this.http.post<PlatoResponse>(this.url, plato);
  }

  actualizar(id: number, plato: PlatoRequest): Observable<PlatoResponse> {
    return this.http.put<PlatoResponse>(`${this.url}/${id}`, plato);
  }

  guardarReceta(id: number, receta: RecetaRequest): Observable<CostoPlatoResponse> {
    return this.http.put<CostoPlatoResponse>(`${this.url}/${id}/receta`, receta);
  }

  obtenerCosto(id: number): Observable<CostoPlatoResponse> {
    return this.http.get<CostoPlatoResponse>(`${this.url}/${id}/costo`);
  }
}
