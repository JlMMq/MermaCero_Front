import { UnidadMedida } from './unidad-medida';

export interface InsumoResponse {
  id: number;
  nombre: string;
  unidadMedida: UnidadMedida;
  categoria: string;
  stockActual: number;
  stockMinimo: number;
  costoUnitario: number;
}
