import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const TOLERANCIA_DECIMAL = 1e-9;

export const noEnBlanco: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valor = control.value;
  return typeof valor === 'string' && valor.trim() === '' ? { required: true } : null;
};

export const mayorQueCero: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valor = control.value;
  return typeof valor === 'number' && valor <= 0 ? { mayorQueCero: true } : null;
};

export function maximoDecimales(maximo: number): ValidatorFn {
  const factor = 10 ** maximo;
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = control.value;
    if (typeof valor !== 'number') {
      return null;
    }
    const escalado = valor * factor;
    return Math.abs(escalado - Math.round(escalado)) < TOLERANCIA_DECIMAL
      ? null
      : { maximoDecimales: { maximo } };
  };
}
