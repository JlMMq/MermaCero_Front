import { DetalleCostoResponse } from './detalle-costo-response';

export interface CostoPlatoResponse {
  platoId: number;
  platoNombre: string;
  precioVenta: number;
  costoEstimado: number;
  margen: number | null;
  detalles: DetalleCostoResponse[];
}
