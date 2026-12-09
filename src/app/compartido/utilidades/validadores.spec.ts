import { FormArray, FormControl, FormGroup } from '@angular/forms';

import { almenosUnElemento, fechaNoFutura, fechaNoPasada, maximoDecimales, mayorQueCero, noEnBlanco, rangoFechasValido } from './validadores';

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

  describe('fechaNoPasada', () => {
    function diasDesdeHoy(dias: number): Date {
      const ahora = new Date();
      return new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + dias, 18, 30);
    }

    it('debe rechazar una fecha anterior a hoy', () => {
      expect(fechaNoPasada(new FormControl(diasDesdeHoy(-1)))).toEqual({ fechaPasada: true });
    });

    it('debe aceptar hoy aunque la hora ya haya pasado', () => {
      expect(fechaNoPasada(new FormControl(diasDesdeHoy(0)))).toBeNull();
    });

    it('debe aceptar una fecha futura', () => {
      expect(fechaNoPasada(new FormControl(diasDesdeHoy(30)))).toBeNull();
    });

    it('debe ignorar un valor vacío', () => {
      expect(fechaNoPasada(new FormControl(null))).toBeNull();
    });
  });

  describe('fechaNoFutura', () => {
    function diasDesdeHoy(dias: number): Date {
      const ahora = new Date();
      return new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + dias, 6, 0);
    }

    it('debe rechazar una fecha posterior a hoy', () => {
      expect(fechaNoFutura(new FormControl(diasDesdeHoy(1)))).toEqual({ fechaFutura: true });
    });

    it('debe aceptar hoy', () => {
      expect(fechaNoFutura(new FormControl(diasDesdeHoy(0)))).toBeNull();
    });

    it('debe aceptar una fecha pasada', () => {
      expect(fechaNoFutura(new FormControl(diasDesdeHoy(-10)))).toBeNull();
    });

    it('debe ignorar un valor vacío', () => {
      expect(fechaNoFutura(new FormControl(null))).toBeNull();
    });
  });

  describe('almenosUnElemento', () => {
    it('debe rechazar una lista vacía', () => {
      expect(almenosUnElemento(new FormArray([]))).toEqual({ sinElementos: true });
    });

    it('debe aceptar una lista con al menos un elemento', () => {
      expect(almenosUnElemento(new FormArray([new FormControl(1)]))).toBeNull();
    });
  });
});

describe('rangoFechasValido', () => {
  function grupo(desde: Date | null, hasta: Date | null): FormGroup {
    return new FormGroup(
      { desde: new FormControl(desde), hasta: new FormControl(hasta) },
      { validators: rangoFechasValido('desde', 'hasta') }
    );
  }

  it('debe aceptar un rango con desde anterior a hasta', () => {
    expect(grupo(new Date(2026, 10, 1), new Date(2026, 10, 22)).errors).toBeNull();
  });

  it('debe aceptar un rango de un solo día', () => {
    expect(grupo(new Date(2026, 10, 22, 8), new Date(2026, 10, 22, 20)).errors).toBeNull();
  });

  it('debe rechazar un rango con desde posterior a hasta', () => {
    expect(grupo(new Date(2026, 10, 23), new Date(2026, 10, 22)).errors).toEqual({ rangoInvertido: true });
  });

  it('no debe opinar cuando falta alguna fecha', () => {
    expect(grupo(null, new Date(2026, 10, 22)).errors).toBeNull();
    expect(grupo(new Date(2026, 10, 1), null).errors).toBeNull();
  });
});
