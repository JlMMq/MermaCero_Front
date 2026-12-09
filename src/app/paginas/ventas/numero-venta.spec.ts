import { formatearNumeroVenta } from './numero-venta';

describe('formatearNumeroVenta', () => {
  it('debe completar con ceros hasta cuatro dígitos', () => {
    expect(formatearNumeroVenta(7)).toBe('V-0007');
    expect(formatearNumeroVenta(232)).toBe('V-0232');
  });

  it('debe conservar los identificadores de cuatro dígitos o más', () => {
    expect(formatearNumeroVenta(1234)).toBe('V-1234');
    expect(formatearNumeroVenta(12345)).toBe('V-12345');
  });
});
