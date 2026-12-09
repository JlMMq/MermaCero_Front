import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { InsumoRequest } from '../modelos/insumo-request';
import { InsumoResponse } from '../modelos/insumo-response';

@Injectable({ providedIn: 'root' })
export class InsumoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/insumos`;

  listar(): Observable<InsumoResponse[]> {
    return this.http.get<InsumoResponse[]>(this.url);
  }

  alertasStock(): Observable<InsumoResponse[]> {
    return this.http.get<InsumoResponse[]>(`${this.url}/alertas-stock`);
  }

  buscarPorId(id: number): Observable<InsumoResponse> {
    return this.http.get<InsumoResponse>(`${this.url}/${id}`);
  }

  registrar(insumo: InsumoRequest): Observable<InsumoResponse> {
    return this.http.post<InsumoResponse>(this.url, insumo);
  }

  actualizar(id: number, insumo: InsumoRequest): Observable<InsumoResponse> {
    return this.http.put<InsumoResponse>(`${this.url}/${id}`, insumo);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
