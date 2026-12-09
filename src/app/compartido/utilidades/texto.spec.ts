import { normalizarTexto } from './texto';

describe('normalizarTexto', () => {
  it('debe quitar tildes y pasar a minúsculas', () => {
    expect(normalizarTexto('Ají Amarillo')).toBe('aji amarillo');
  });

  it('debe conservar la ñ como letra base', () => {
    expect(normalizarTexto('Causa Limeña')).toBe('causa limena');
  });

  it('debe quitar los espacios de los extremos', () => {
    expect(normalizarTexto('  Arroz  ')).toBe('arroz');
  });
});
