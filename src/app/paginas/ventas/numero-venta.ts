const DIGITOS_NUMERO = 4;

export function formatearNumeroVenta(id: number): string {
  return `V-${String(id).padStart(DIGITOS_NUMERO, '0')}`;
}
