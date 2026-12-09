import { LoteResponse } from '../../modelos/lote-response';

export function estaVencido(lote: Pick<LoteResponse, 'diasRestantes'>): boolean {
  return lote.diasRestantes < 0;
}

export function formatearNumeroLote(id: number): string {
  return `L-${String(id).padStart(4, '0')}`;
}
