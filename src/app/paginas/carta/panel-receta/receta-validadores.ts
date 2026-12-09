import { AbstractControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';

export const sinInsumosRepetidos: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const filas = control instanceof FormArray ? control.controls : [];
  const identificadores = filas
    .map((fila) => fila.get('insumoId')?.value as number | null | undefined)
    .filter((identificador): identificador is number => typeof identificador === 'number');

  return new Set(identificadores).size === identificadores.length
    ? null
    : { insumoRepetido: true };
};
