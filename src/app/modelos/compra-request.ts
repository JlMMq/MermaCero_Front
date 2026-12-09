import { LoteCompraRequest } from './lote-compra-request';

export interface CompraRequest {
  proveedorId: number;
  fecha: string;
  lotes: LoteCompraRequest[];
}
