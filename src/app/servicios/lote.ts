import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { LoteResponse } from '../modelos/lote-response';

@Injectable({ providedIn: 'root' })
export class LoteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/lotes`;

  porVencer(dias: number): Observable<LoteResponse[]> {
    return this.http.get<LoteResponse[]>(`${this.url}/por-vencer`, {
      params: { dias: String(dias) }
    });
  }
}
