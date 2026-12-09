const ESCALA_CANTIDAD = 1000;
const ESCALA_COSTO = 10000;
const ESCALA_TOTAL = 100000;

export interface LoteParaTotal {
  cantidad: number | null;
  costoUnitario: number | null;
}

export function calcularTotalCompra(lotes: LoteParaTotal[]): number {
  const suma = lotes.reduce((acumulado, lote) => {
    if (lote.cantidad === null || lote.costoUnitario === null) {
      return acumulado;
    }
    const milesimas = Math.round(lote.cantidad * ESCALA_CANTIDAD);
    const diezmilesimas = Math.round(lote.costoUnitario * ESCALA_COSTO);
    return acumulado + milesimas * diezmilesimas;
  }, 0);

  const centimos = Math.floor((suma + ESCALA_TOTAL / 2) / ESCALA_TOTAL);
  return centimos / 100;
}
