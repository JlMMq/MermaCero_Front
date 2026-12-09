import { UnidadMedida } from './unidad-medida';

export interface InsumoRequest {
  nombre: string;
  unidadMedida: UnidadMedida;
  categoria: string;
  stockMinimo: number;
}
