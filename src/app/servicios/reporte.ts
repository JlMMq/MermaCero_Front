import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { ReporteMermasResponse } from '../modelos/reporte-mermas-response';
import { ResumenMermasMesResponse } from '../modelos/resumen-mermas-mes-response';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reportes/mermas`;

  mermas(desde: string, hasta: string): Observable<ReporteMermasResponse> {
    return this.http.get<ReporteMermasResponse>(this.url, { params: { desde, hasta } });
  }

  resumenMermasMesActual(): Observable<ResumenMermasMesResponse> {
    return this.http.get<ResumenMermasMesResponse>(`${this.url}/mes-actual`);
  }
}
