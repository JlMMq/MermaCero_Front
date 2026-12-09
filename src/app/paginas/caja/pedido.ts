import { PlatoResponse } from '../../modelos/plato-response';

export interface LineaPedido {
  plato: PlatoResponse;
  cantidad: number;
}

const CANTIDAD_MINIMA = 1;

export function agregarPlato(lineas: LineaPedido[], plato: PlatoResponse): LineaPedido[] {
  const existe = lineas.some((linea) => linea.plato.id === plato.id);
  if (!existe) {
    return [...lineas, { plato, cantidad: CANTIDAD_MINIMA }];
  }
  return cambiarCantidad(lineas, plato.id, 1);
}

export function cambiarCantidad(
  lineas: LineaPedido[],
  platoId: number,
  variacion: number
): LineaPedido[] {
  return lineas.map((linea) => {
    if (linea.plato.id !== platoId) {
      return linea;
    }
    const nueva = linea.cantidad + variacion;
    return nueva < CANTIDAD_MINIMA ? linea : { ...linea, cantidad: nueva };
  });
}

export function quitarLinea(lineas: LineaPedido[], platoId: number): LineaPedido[] {
  return lineas.filter((linea) => linea.plato.id !== platoId);
}

export function subtotalLinea(linea: LineaPedido): number {
  return (Math.round(linea.plato.precioVenta * 100) * linea.cantidad) / 100;
}

export function totalPrevio(lineas: LineaPedido[]): number {
  const centimos = lineas.reduce(
    (acumulado, linea) => acumulado + Math.round(linea.plato.precioVenta * 100) * linea.cantidad,
    0
  );
  return centimos / 100;
}
