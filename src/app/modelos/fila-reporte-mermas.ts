import { MotivoMerma } from './motivo-merma';
import { UnidadMedida } from './unidad-medida';

export interface FilaReporteMermas {
  insumoId: number;
  insumoNombre: string;
  unidadMedida: UnidadMedida;
  motivo: MotivoMerma;
  cantidad: number;
  costo: number;
}
