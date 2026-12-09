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

export const maximoDosDecimales: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const valor = control.value;
  if (typeof valor !== 'number') {
    return null;
  }
  const centavos = valor * 100;
  return Math.abs(centavos - Math.round(centavos)) < TOLERANCIA_DECIMAL
    ? null
    : { maximoDosDecimales: true };
};
