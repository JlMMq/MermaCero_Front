import { tieneStockBajo } from './stock-bajo';

describe('tieneStockBajo', () => {
  it('debe resaltar cuando el stock actual es menor al mínimo', () => {
    expect(tieneStockBajo({ stockActual: 3, stockMinimo: 10 })).toBeTrue();
  });

  it('debe resaltar cuando el stock actual es igual al mínimo', () => {
    expect(tieneStockBajo({ stockActual: 10, stockMinimo: 10 })).toBeTrue();
  });

  it('no debe resaltar cuando el stock actual supera al mínimo', () => {
    expect(tieneStockBajo({ stockActual: 45, stockMinimo: 20 })).toBeFalse();
  });

  it('debe resaltar cuando el stock y el mínimo son cero', () => {
    expect(tieneStockBajo({ stockActual: 0, stockMinimo: 0 })).toBeTrue();
  });

  it('debe comparar cantidades decimales', () => {
    expect(tieneStockBajo({ stockActual: 0.5, stockMinimo: 2 })).toBeTrue();
    expect(tieneStockBajo({ stockActual: 2.001, stockMinimo: 2 })).toBeFalse();
  });
});
