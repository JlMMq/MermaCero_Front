export function esMargenNegativo(margen: number | null): boolean {
  return margen !== null && margen < 0;
}
