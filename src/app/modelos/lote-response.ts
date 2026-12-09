import { UnidadMedida } from './unidad-medida';

export interface LoteResponse {
  id: number;
  insumoId: number;
  insumoNombre: string;
  unidadMedida: UnidadMedida;
  cantidadDisponible: number;
  fechaVencimiento: string;
  diasRestantes: number;
}
