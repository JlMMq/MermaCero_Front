import { puedeAnular } from './anulacion';

describe('puedeAnular', () => {
  const ahora = new Date(2026, 10, 22, 14, 30);

  it('debe permitir anular una venta REGISTRADA de hoy', () => {
    expect(puedeAnular({ estado: 'REGISTRADA', fechaHora: '2026-11-22T12:10:00' }, ahora)).toBeTrue();
  });

  it('debe permitir anular una venta de hoy aunque sea de la primera hora del día', () => {
    expect(puedeAnular({ estado: 'REGISTRADA', fechaHora: '2026-11-22T00:00:01' }, ahora)).toBeTrue();
  });

  it('no debe permitir anular una venta ya ANULADA', () => {
    expect(puedeAnular({ estado: 'ANULADA', fechaHora: '2026-11-22T12:10:00' }, ahora)).toBeFalse();
  });

  it('no debe permitir anular una venta REGISTRADA de otro día', () => {
    expect(puedeAnular({ estado: 'REGISTRADA', fechaHora: '2026-11-21T23:59:59' }, ahora)).toBeFalse();
    expect(puedeAnular({ estado: 'REGISTRADA', fechaHora: '2026-11-23T00:00:00' }, ahora)).toBeFalse();
  });

  it('debe usar la fecha actual cuando no se indica otra', () => {
    const hoyIso = new Date();
    const mes = String(hoyIso.getMonth() + 1).padStart(2, '0');
    const dia = String(hoyIso.getDate()).padStart(2, '0');

    expect(
      puedeAnular({ estado: 'REGISTRADA', fechaHora: `${hoyIso.getFullYear()}-${mes}-${dia}T08:00:00` })
    ).toBeTrue();
  });
});
