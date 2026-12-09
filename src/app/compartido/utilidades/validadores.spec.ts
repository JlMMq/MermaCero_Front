import { FormControl } from '@angular/forms';

import { maximoDecimales, mayorQueCero, noEnBlanco } from './validadores';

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

  describe('maximoDecimales', () => {
    it('debe aceptar enteros y hasta dos decimales cuando el máximo es 2', () => {
      const validador = maximoDecimales(2);

      expect(validador(new FormControl(10))).toBeNull();
      expect(validador(new FormControl(10.5))).toBeNull();
      expect(validador(new FormControl(10.55))).toBeNull();
      expect(validador(new FormControl(1.15))).toBeNull();
    });

    it('debe rechazar más de dos decimales cuando el máximo es 2', () => {
      const validador = maximoDecimales(2);

      expect(validador(new FormControl(10.555))).toEqual({ maximoDecimales: { maximo: 2 } });
      expect(validador(new FormControl(0.001))).toEqual({ maximoDecimales: { maximo: 2 } });
    });

    it('debe aceptar hasta tres decimales cuando el máximo es 3', () => {
      const validador = maximoDecimales(3);

      expect(validador(new FormControl(0.125))).toBeNull();
      expect(validador(new FormControl(0.001))).toBeNull();
      expect(validador(new FormControl(2.3))).toBeNull();
    });

    it('debe rechazar más de tres decimales cuando el máximo es 3', () => {
      expect(maximoDecimales(3)(new FormControl(0.1234))).toEqual({
        maximoDecimales: { maximo: 3 }
      });
    });

    it('debe ignorar un valor vacío', () => {
      expect(maximoDecimales(2)(new FormControl(null))).toBeNull();
    });
  });
});
