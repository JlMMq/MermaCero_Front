import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { MermaRequest } from '../modelos/merma-request';
import { MermaResponse } from '../modelos/merma-response';

@Injectable({ providedIn: 'root' })
export class MermaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/mermas`;

  registrar(merma: MermaRequest): Observable<MermaResponse> {
    return this.http.post<MermaResponse>(this.url, merma);
  }

  listarPorFecha(fecha: string): Observable<MermaResponse[]> {
    return this.http.get<MermaResponse[]>(this.url, { params: { fecha } });
  }
}
