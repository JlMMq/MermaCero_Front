import { CostoMotivo } from './costo-motivo';
import { FilaReporteMermas } from './fila-reporte-mermas';

export interface ReporteMermasResponse {
  desde: string;
  hasta: string;
  costoTotal: number;
  filas: FilaReporteMermas[];
  porMotivo: CostoMotivo[];
}
