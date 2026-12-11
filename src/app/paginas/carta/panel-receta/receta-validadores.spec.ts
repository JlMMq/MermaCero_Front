import { FormArray, FormControl, FormGroup } from '@angular/forms';

import { sinInsumosRepetidos } from './receta-validadores';

describe('sinInsumosRepetidos', () => {
  function fila(insumoId: number | null): FormGroup {
    return new FormGroup({
      insumoId: new FormControl<number | null>(insumoId),
      cantidad: new FormControl<number | null>(1)
    });
  }

  it('debe aceptar una receta sin insumos repetidos', () => {
    const detalles = new FormArray([fila(1), fila(2), fila(3)]);

    expect(sinInsumosRepetidos(detalles)).toBeNull();
  });

  it('debe rechazar una receta con el mismo insumo dos veces', () => {
    const detalles = new FormArray([fila(1), fila(2), fila(1)]);

    expect(sinInsumosRepetidos(detalles)).toEqual({ insumoRepetido: true });
  });

  it('debe ignorar las filas sin insumo elegido', () => {
    const detalles = new FormArray([fila(null), fila(null), fila(4)]);

    expect(sinInsumosRepetidos(detalles)).toBeNull();
  });

  it('debe aceptar una receta vacía', () => {
    expect(sinInsumosRepetidos(new FormArray([]))).toBeNull();
  });

  it('debe aceptar un control que no es una lista de filas', () => {
    expect(sinInsumosRepetidos(new FormControl(null))).toBeNull();
  });
});
