import { AbstractControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';

import { hoy, inicioDelDia } from './fechas';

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

export const fechaNoPasada: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valor = control.value;
  return valor instanceof Date && !isNaN(valor.getTime()) && inicioDelDia(valor) < hoy()
    ? { fechaPasada: true }
    : null;
};

export const fechaNoFutura: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valor = control.value;
  return valor instanceof Date && !isNaN(valor.getTime()) && inicioDelDia(valor) > hoy()
    ? { fechaFutura: true }
    : null;
};

export const almenosUnElemento: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  return control instanceof FormArray && control.length === 0 ? { sinElementos: true } : null;
};

export function rangoFechasValido(desde: string, hasta: string): ValidatorFn {
  return (grupo: AbstractControl): ValidationErrors | null => {
    const inicio = grupo.get(desde)?.value;
    const fin = grupo.get(hasta)?.value;
    const validas =
      inicio instanceof Date && fin instanceof Date && !isNaN(inicio.getTime()) && !isNaN(fin.getTime());
    return validas && inicioDelDia(inicio) > inicioDelDia(fin) ? { rangoInvertido: true } : null;
  };
}
