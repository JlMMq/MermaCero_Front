import { MotivoMerma } from './motivo-merma';
import { UnidadMedida } from './unidad-medida';

export interface MermaResponse {
  id: number;
  insumoId: number;
  insumoNombre: string;
  loteId: number;
  unidadMedida: UnidadMedida;
  cantidad: number;
  motivo: MotivoMerma;
  costo: number;
  fecha: string;
  usuarioNombre: string;
}
