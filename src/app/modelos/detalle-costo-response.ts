import { UnidadMedida } from './unidad-medida';

export interface DetalleCostoResponse {
  insumoId: number;
  insumoNombre: string;
  unidadMedida: UnidadMedida;
  cantidad: number;
  costoUnitario: number;
  subtotal: number;
}
