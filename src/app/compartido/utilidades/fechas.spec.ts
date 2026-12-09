import { inicioDelMes, formatearFechaIso, hoy, inicioDelDia } from './fechas';

describe('fechas', () => {
  it('debe formatear la fecha local como yyyy-MM-dd sin desfase por zona horaria', () => {
    expect(formatearFechaIso(new Date(2026, 10, 22, 23, 59))).toBe('2026-11-22');
    expect(formatearFechaIso(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
  });

  it('debe completar con ceros el mes y el día', () => {
    expect(formatearFechaIso(new Date(2027, 2, 9))).toBe('2027-03-09');
  });

  it('debe llevar una fecha al inicio de su día', () => {
    const inicio = inicioDelDia(new Date(2026, 10, 22, 15, 30, 45));

    expect(inicio.getHours()).toBe(0);
    expect(inicio.getMinutes()).toBe(0);
    expect(inicio.getDate()).toBe(22);
  });

  it('debe devolver hoy a medianoche', () => {
    const ahora = new Date();
    const fecha = hoy();

    expect(fecha.getDate()).toBe(ahora.getDate());
    expect(fecha.getHours()).toBe(0);
  });
});

describe('inicioDelMes', () => {
  it('debe devolver el primer día del mes de la fecha', () => {
    expect(inicioDelMes(new Date(2026, 10, 22, 15, 30))).toEqual(new Date(2026, 10, 1));
  });
});
