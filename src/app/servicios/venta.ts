import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { OMITIR_AVISO_422 } from '../core/interceptores/contexto-http';
import { AnulacionRequest } from '../modelos/anulacion-request';
import { VentaRequest } from '../modelos/venta-request';
import { VentaResponse } from '../modelos/venta-response';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/ventas`;

  registrar(venta: VentaRequest): Observable<VentaResponse> {
    return this.http.post<VentaResponse>(this.url, venta, {
      context: new HttpContext().set(OMITIR_AVISO_422, true)
    });
  }

  anular(id: number, motivo: string): Observable<VentaResponse> {
    const solicitud: AnulacionRequest = { motivo };
    return this.http.patch<VentaResponse>(`${this.url}/${id}/anular`, solicitud);
  }

  listarPorFecha(fecha: string): Observable<VentaResponse[]> {
    return this.http.get<VentaResponse[]>(this.url, { params: { fecha } });
  }
}
