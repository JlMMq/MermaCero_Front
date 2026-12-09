import { formatearFechaIso } from '../../compartido/utilidades/fechas';
import { VentaResponse } from '../../modelos/venta-response';

const LONGITUD_FECHA_ISO = 10;

export function puedeAnular(
  venta: Pick<VentaResponse, 'estado' | 'fechaHora'>,
  ahora: Date = new Date()
): boolean {
  const fechaVenta = venta.fechaHora.slice(0, LONGITUD_FECHA_ISO);
  return venta.estado === 'REGISTRADA' && fechaVenta === formatearFechaIso(ahora);
}
