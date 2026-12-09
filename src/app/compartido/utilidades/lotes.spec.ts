import { estaVencido, formatearNumeroLote } from './vencimiento';

describe('estaVencido', () => {
  it('debe marcar vencido un lote con días restantes negativos', () => {
    expect(estaVencido({ diasRestantes: -1 })).toBeTrue();
    expect(estaVencido({ diasRestantes: -10 })).toBeTrue();
  });

  it('no debe marcar vencido un lote que vence hoy', () => {
    expect(estaVencido({ diasRestantes: 0 })).toBeFalse();
  });

  it('no debe marcar vencido un lote que vence en el futuro', () => {
    expect(estaVencido({ diasRestantes: 5 })).toBeFalse();
  });
});

describe('formatearNumeroLote', () => {
  it('debe completar con ceros hasta cuatro dígitos', () => {
    expect(formatearNumeroLote(142)).toBe('L-0142');
    expect(formatearNumeroLote(7)).toBe('L-0007');
  });

  it('debe conservar los identificadores de cinco dígitos o más', () => {
    expect(formatearNumeroLote(12345)).toBe('L-12345');
  });
});
