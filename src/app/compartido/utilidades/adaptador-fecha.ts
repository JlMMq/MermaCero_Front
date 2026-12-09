import { Injectable, Provider } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatDateFormats, NativeDateAdapter } from '@angular/material/core';

export const FORMATO_FECHA_ENTRADA = 'dd/MM/yyyy';

const PATRON_FECHA = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

@Injectable()
export class AdaptadorFecha extends NativeDateAdapter {
  override parse(valor: unknown): Date | null {
    if (typeof valor === 'number') {
      return new Date(valor);
    }
    if (typeof valor !== 'string' || valor.trim() === '') {
      return null;
    }
    const coincidencia = PATRON_FECHA.exec(valor.trim());
    if (!coincidencia) {
      return this.invalid();
    }
    const dia = Number(coincidencia[1]);
    const mes = Number(coincidencia[2]) - 1;
    const anio = Number(coincidencia[3]);
    const fecha = new Date(anio, mes, dia);
    const esReal =
      fecha.getFullYear() === anio && fecha.getMonth() === mes && fecha.getDate() === dia;
    return esReal ? fecha : this.invalid();
  }

  override format(fecha: Date, formato: unknown): string {
    if (formato === FORMATO_FECHA_ENTRADA) {
      if (!this.isValid(fecha)) {
        throw Error('AdaptadorFecha: no se puede formatear una fecha inválida.');
      }
      const dia = String(fecha.getDate()).padStart(2, '0');
      const mes = String(fecha.getMonth() + 1).padStart(2, '0');
      return `${dia}/${mes}/${fecha.getFullYear()}`;
    }
    return super.format(fecha, formato as object);
  }
}

export const FORMATOS_FECHA: MatDateFormats = {
  parse: { dateInput: FORMATO_FECHA_ENTRADA },
  display: {
    dateInput: FORMATO_FECHA_ENTRADA,
    monthYearLabel: { year: 'numeric', month: 'short' },
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
    monthYearA11yLabel: { year: 'numeric', month: 'long' }
  }
};

export const PROVEEDORES_FECHA: Provider[] = [
  { provide: MAT_DATE_LOCALE, useValue: 'es-PE' },
  { provide: DateAdapter, useClass: AdaptadorFecha },
  { provide: MAT_DATE_FORMATS, useValue: FORMATOS_FECHA }
];
