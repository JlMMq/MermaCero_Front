import { calcularTotalCompra } from './total-compra';

describe('calcularTotalCompra', () => {
  it('debe sumar cantidad por costo unitario de cada lote', () => {
    const total = calcularTotalCompra([
      { cantidad: 20, costoUnitario: 9.5 },
      { cantidad: 48, costoUnitario: 3.8 },
      { cantidad: 5, costoUnitario: 7 }
    ]);

    expect(total).toBe(407.4);
  });

  it('debe devolver cero cuando no hay lotes', () => {
    expect(calcularTotalCompra([])).toBe(0);
  });

  it('debe ignorar los lotes incompletos', () => {
    const total = calcularTotalCompra([
      { cantidad: 2, costoUnitario: 10 },
      { cantidad: null, costoUnitario: 5 },
      { cantidad: 3, costoUnitario: null }
    ]);

    expect(total).toBe(20);
  });

  it('debe evitar errores de coma flotante', () => {
    expect(calcularTotalCompra([{ cantidad: 3, costoUnitario: 0.1 }])).toBe(0.3);
    expect(calcularTotalCompra([{ cantidad: 0.1, costoUnitario: 0.2 }])).toBe(0.02);
  });

  it('debe redondear el total a dos decimales con la mitad hacia arriba', () => {
    expect(calcularTotalCompra([{ cantidad: 1, costoUnitario: 0.005 }])).toBe(0.01);
    expect(calcularTotalCompra([{ cantidad: 1, costoUnitario: 0.0049 }])).toBe(0);
  });

  it('debe usar cantidades con tres decimales y costos con cuatro', () => {
    expect(calcularTotalCompra([{ cantidad: 2.345, costoUnitario: 1.2345 }])).toBe(2.89);
  });
});
