import { UnidadMedida } from './unidad-medida';

export interface LoteCompraResponse {
  id: number;
  insumoId: number;
  insumoNombre: string;
  unidadMedida: UnidadMedida;
  cantidad: number;
  costoUnitario: number;
  fechaVencimiento: string;
}
