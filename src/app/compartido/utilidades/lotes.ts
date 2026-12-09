import { LoteResponse } from '../../modelos/lote-response';
import { ETIQUETAS_UNIDAD } from '../../modelos/unidad-medida';

export function estaVencido(lote: Pick<LoteResponse, 'diasRestantes'>): boolean {
  return lote.diasRestantes < 0;
}

export function formatearNumeroLote(id: number): string {
  return `L-${String(id).padStart(4, '0')}`;
}

export function textoOpcionLote(lote: LoteResponse): string {
  const [anio, mes, dia] = lote.fechaVencimiento.split('-');
  const partes = [
    formatearNumeroLote(lote.id),
    `${lote.cantidadDisponible} ${ETIQUETAS_UNIDAD[lote.unidadMedida]} disp.`,
    `vence ${dia}/${mes}/${anio}`
  ];
  if (estaVencido(lote)) {
    partes.push('Vencido');
  }
  return partes.join(' · ');
}
