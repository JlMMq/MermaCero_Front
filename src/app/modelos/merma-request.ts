import { MotivoMerma } from './motivo-merma';

export interface MermaRequest {
  loteId: number;
  cantidad: number;
  motivo: MotivoMerma;
}
