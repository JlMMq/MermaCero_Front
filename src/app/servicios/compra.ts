import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { CompraRequest } from '../modelos/compra-request';
import { CompraResponse } from '../modelos/compra-response';

@Injectable({ providedIn: 'root' })
export class CompraService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/compras`;

  registrar(compra: CompraRequest): Observable<CompraResponse> {
    return this.http.post<CompraResponse>(this.url, compra);
  }
}
