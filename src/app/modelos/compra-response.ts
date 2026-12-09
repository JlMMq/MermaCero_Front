import { LoteCompraResponse } from './lote-compra-response';

export interface CompraResponse {
  id: number;
  fecha: string;
  total: number;
  proveedorId: number;
  proveedorRazonSocial: string;
  usuarioNombre: string;
  lotes: LoteCompraResponse[];
}
