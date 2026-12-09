import { InsumoResponse } from '../../modelos/insumo-response';

export function tieneStockBajo(insumo: Pick<InsumoResponse, 'stockActual' | 'stockMinimo'>): boolean {
  return insumo.stockActual <= insumo.stockMinimo;
}
