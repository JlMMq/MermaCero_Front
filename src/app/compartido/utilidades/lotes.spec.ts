import { LoteResponse } from '../../modelos/lote-response';
import { estaVencido, formatearNumeroLote, textoOpcionLote } from './lotes';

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

describe('textoOpcionLote', () => {
  const lote: LoteResponse = {
    id: 142,
    insumoId: 10,
    insumoNombre: 'Leche evaporada',
    unidadMedida: 'UNIDAD',
    cantidadDisponible: 12,
    fechaVencimiento: '2026-11-24',
    diasRestantes: 2
  };

  it('debe mostrar número, disponible con unidad y vencimiento', () => {
    expect(textoOpcionLote(lote)).toBe('L-0142 · 12 und disp. · vence 24/11/2026');
  });

  it('debe marcar como Vencido un lote con días restantes negativos', () => {
    expect(textoOpcionLote({ ...lote, diasRestantes: -3 })).toBe(
      'L-0142 · 12 und disp. · vence 24/11/2026 · Vencido'
    );
  });
});
