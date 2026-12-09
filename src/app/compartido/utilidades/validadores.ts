import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const noEnBlanco: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valor = control.value;
  return typeof valor === 'string' && valor.trim() === '' ? { required: true } : null;
};
