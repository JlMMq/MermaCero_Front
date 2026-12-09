import { esMargenNegativo } from './margen';

describe('esMargenNegativo', () => {
  it('debe ser verdadero cuando el margen es menor que cero', () => {
    expect(esMargenNegativo(-12.5)).toBeTrue();
  });

  it('debe ser falso cuando el margen es cero o positivo', () => {
    expect(esMargenNegativo(0)).toBeFalse();
    expect(esMargenNegativo(66)).toBeFalse();
  });

  it('debe ser falso cuando el plato no tiene margen', () => {
    expect(esMargenNegativo(null)).toBeFalse();
  });
});
