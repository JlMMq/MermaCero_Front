import { PlatoResponse } from '../../modelos/plato-response';
import {
  agregarPlato,
  cambiarCantidad,
  LineaPedido,
  quitarLinea,
  subtotalLinea,
  totalPrevio
} from './pedido';

describe('pedido', () => {
  function plato(id: number, precioVenta: number): PlatoResponse {
    return {
      id,
      nombre: `Plato ${id}`,
      categoria: 'Fondos',
      precioVenta,
      activo: true,
      costoEstimado: 5,
      margen: 50
    };
  }

  const aji = plato(1, 28);
  const lomo = plato(2, 35);

  describe('agregarPlato', () => {
    it('debe agregar un plato nuevo con cantidad 1', () => {
      const pedido = agregarPlato([], aji);

      expect(pedido).toEqual([{ plato: aji, cantidad: 1 }]);
    });

    it('debe sumar 1 cuando el plato ya está en el pedido', () => {
      const pedido = agregarPlato(agregarPlato([], aji), aji);

      expect(pedido.length).toBe(1);
      expect(pedido[0].cantidad).toBe(2);
    });

    it('debe conservar el orden de los platos agregados', () => {
      const pedido = agregarPlato(agregarPlato(agregarPlato([], aji), lomo), aji);

      expect(pedido.map((linea) => linea.plato.id)).toEqual([1, 2]);
      expect(pedido.map((linea) => linea.cantidad)).toEqual([2, 1]);
    });

    it('no debe modificar el pedido original', () => {
      const original: LineaPedido[] = [{ plato: aji, cantidad: 1 }];

      agregarPlato(original, aji);

      expect(original[0].cantidad).toBe(1);
    });
  });

  describe('cambiarCantidad', () => {
    it('debe aumentar la cantidad de la línea indicada', () => {
      const pedido = cambiarCantidad([{ plato: aji, cantidad: 2 }, { plato: lomo, cantidad: 1 }], 1, 1);

      expect(pedido.map((linea) => linea.cantidad)).toEqual([3, 1]);
    });

    it('debe disminuir la cantidad de la línea indicada', () => {
      const pedido = cambiarCantidad([{ plato: aji, cantidad: 3 }], 1, -1);

      expect(pedido[0].cantidad).toBe(2);
    });

    it('no debe bajar de 1', () => {
      const pedido = cambiarCantidad([{ plato: aji, cantidad: 1 }], 1, -1);

      expect(pedido[0].cantidad).toBe(1);
    });

    it('debe ignorar un plato que no está en el pedido', () => {
      const pedido = cambiarCantidad([{ plato: aji, cantidad: 2 }], 99, 1);

      expect(pedido[0].cantidad).toBe(2);
    });
  });

  describe('quitarLinea', () => {
    it('debe quitar solo la línea del plato indicado', () => {
      const pedido = quitarLinea([{ plato: aji, cantidad: 2 }, { plato: lomo, cantidad: 1 }], 1);

      expect(pedido.map((linea) => linea.plato.id)).toEqual([2]);
    });

    it('debe dejar el pedido vacío cuando se quita la única línea', () => {
      expect(quitarLinea([{ plato: aji, cantidad: 2 }], 1)).toEqual([]);
    });
  });

  describe('totalPrevio', () => {
    it('debe sumar precio por cantidad de cada línea', () => {
      const total = totalPrevio([
        { plato: plato(1, 28), cantidad: 2 },
        { plato: plato(2, 35), cantidad: 1 },
        { plato: plato(3, 8), cantidad: 3 }
      ]);

      expect(total).toBe(115);
    });

    it('debe devolver cero con el pedido vacío', () => {
      expect(totalPrevio([])).toBe(0);
    });

    it('debe evitar errores de coma flotante con precios decimales', () => {
      expect(totalPrevio([{ plato: plato(1, 0.1), cantidad: 3 }])).toBe(0.3);
      expect(totalPrevio([{ plato: plato(1, 19.99), cantidad: 3 }])).toBe(59.97);
    });
  });

  describe('subtotalLinea', () => {
    it('debe multiplicar el precio por la cantidad', () => {
      expect(subtotalLinea({ plato: plato(1, 12.5), cantidad: 4 })).toBe(50);
    });
  });
});
