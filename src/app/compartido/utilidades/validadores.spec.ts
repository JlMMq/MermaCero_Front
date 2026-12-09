import { FormControl } from '@angular/forms';

import { maximoDosDecimales, mayorQueCero, noEnBlanco } from './validadores';

describe('validadores', () => {
  describe('noEnBlanco', () => {
    it('debe rechazar un texto formado solo por espacios', () => {
      expect(noEnBlanco(new FormControl('   '))).toEqual({ required: true });
    });

    it('debe aceptar un texto con contenido', () => {
      expect(noEnBlanco(new FormControl(' Arroz '))).toBeNull();
    });

    it('debe ignorar valores que no son texto', () => {
      expect(noEnBlanco(new FormControl(null))).toBeNull();
    });
  });

  describe('mayorQueCero', () => {
    it('debe rechazar cero y negativos', () => {
      expect(mayorQueCero(new FormControl(0))).toEqual({ mayorQueCero: true });
      expect(mayorQueCero(new FormControl(-5))).toEqual({ mayorQueCero: true });
    });

    it('debe aceptar un valor positivo', () => {
      expect(mayorQueCero(new FormControl(0.01))).toBeNull();
    });

    it('debe ignorar un valor vacío', () => {
      expect(mayorQueCero(new FormControl(null))).toBeNull();
    });
  });

  describe('maximoDosDecimales', () => {
    it('debe aceptar enteros y hasta dos decimales', () => {
      expect(maximoDosDecimales(new FormControl(10))).toBeNull();
      expect(maximoDosDecimales(new FormControl(10.5))).toBeNull();
      expect(maximoDosDecimales(new FormControl(10.55))).toBeNull();
      expect(maximoDosDecimales(new FormControl(1.15))).toBeNull();
    });

    it('debe rechazar más de dos decimales', () => {
      expect(maximoDosDecimales(new FormControl(10.555))).toEqual({ maximoDosDecimales: true });
      expect(maximoDosDecimales(new FormControl(0.001))).toEqual({ maximoDosDecimales: true });
    });

    it('debe ignorar un valor vacío', () => {
      expect(maximoDosDecimales(new FormControl(null))).toBeNull();
    });
  });
});
