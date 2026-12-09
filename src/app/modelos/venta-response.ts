import { DetalleVentaResponse } from './detalle-venta-response';
import { EstadoVenta } from './estado-venta';

export interface VentaResponse {
  id: number;
  fechaHora: string;
  total: number;
  estado: EstadoVenta;
  usuarioNombre: string;
  motivoAnulacion: string | null;
  fechaAnulacion: string | null;
  detalles: DetalleVentaResponse[];
}
