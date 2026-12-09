export interface PlatoResponse {
  id: number;
  nombre: string;
  categoria: string;
  precioVenta: number;
  activo: boolean;
  costoEstimado: number;
  margen: number | null;
}
