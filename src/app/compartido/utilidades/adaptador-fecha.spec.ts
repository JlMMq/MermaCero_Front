import { TestBed } from '@angular/core/testing';
import { DateAdapter } from '@angular/material/core';

import { AdaptadorFecha, FORMATO_FECHA_ENTRADA, PROVEEDORES_FECHA } from './adaptador-fecha';

describe('AdaptadorFecha', () => {
  let adaptador: AdaptadorFecha;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: PROVEEDORES_FECHA });
    adaptador = TestBed.inject(DateAdapter) as AdaptadorFecha;
  });

  it('debe interpretar dd/MM/yyyy como día, mes y año', () => {
    const fecha = adaptador.parse('22/11/2026')!;

    expect(fecha.getFullYear()).toBe(2026);
    expect(fecha.getMonth()).toBe(10);
    expect(fecha.getDate()).toBe(22);
  });

  it('debe aceptar día y mes de un solo dígito', () => {
    const fecha = adaptador.parse('5/3/2027')!;

    expect(fecha.getMonth()).toBe(2);
    expect(fecha.getDate()).toBe(5);
  });

  it('debe devolver una fecha inválida cuando el día no existe', () => {
    expect(adaptador.isValid(adaptador.parse('31/02/2026')!)).toBeFalse();
  });

  it('debe devolver una fecha inválida cuando el texto no tiene el formato', () => {
    expect(adaptador.isValid(adaptador.parse('2026-11-22')!)).toBeFalse();
    expect(adaptador.isValid(adaptador.parse('hola')!)).toBeFalse();
  });

  it('debe devolver null cuando el texto está vacío', () => {
    expect(adaptador.parse('')).toBeNull();
    expect(adaptador.parse('   ')).toBeNull();
  });

  it('debe mostrar la fecha como dd/MM/yyyy con ceros a la izquierda', () => {
    expect(adaptador.format(new Date(2026, 2, 5), FORMATO_FECHA_ENTRADA)).toBe(
      '05/03/2026'
    );
  });

  it('debe interpretar un número como marca de tiempo', () => {
    const marca = new Date(2026, 10, 22).getTime();

    expect(adaptador.parse(marca)!.getTime()).toBe(marca);
  });

  it('debe lanzar un error al formatear una fecha inválida con dd/MM/yyyy', () => {
    expect(() => adaptador.format(new Date(NaN), FORMATO_FECHA_ENTRADA)).toThrowError(
      /fecha inválida/
    );
  });

  it('debe delegar en el adaptador nativo cuando el formato es otro', () => {
    const fecha = new Date(2026, 10, 22);

    expect(adaptador.format(fecha, { year: 'numeric', month: 'long' })).toContain('2026');
  });
});
