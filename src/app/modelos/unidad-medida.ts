export type UnidadMedida = 'KG' | 'G' | 'L' | 'ML' | 'UNIDAD';

export const UNIDADES_MEDIDA: UnidadMedida[] = ['KG', 'G', 'L', 'ML', 'UNIDAD'];

export const ETIQUETAS_UNIDAD: Record<UnidadMedida, string> = {
  KG: 'kg',
  G: 'g',
  L: 'L',
  ML: 'mL',
  UNIDAD: 'und'
};
