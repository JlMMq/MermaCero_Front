import { normalizarTexto } from '../../compartido/utilidades/texto';
import { InsumoResponse } from '../../modelos/insumo-response';

export function filtrarPorNombre(insumos: InsumoResponse[], texto: string): InsumoResponse[] {
  const buscado = normalizarTexto(texto);
  if (!buscado) {
    return insumos;
  }
  return insumos.filter((insumo) => normalizarTexto(insumo.nombre).includes(buscado));
}
