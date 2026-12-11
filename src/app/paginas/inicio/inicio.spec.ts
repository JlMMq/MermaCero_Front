import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { InsumoResponse } from '../../modelos/insumo-response';
import { LoteResponse } from '../../modelos/lote-response';
import { InsumoService } from '../../servicios/insumo';
import { LoteService } from '../../servicios/lote';
import { ReporteService } from '../../servicios/reporte';
import { Inicio } from './inicio';

describe('Inicio', () => {
  const alertas: InsumoResponse[] = [
    { id: 1, nombre: 'Pollo entero', unidadMedida: 'KG', categoria: 'Carnes', stockActual: 3, stockMinimo: 10, costoUnitario: 9 },
    { id: 2, nombre: 'Ají amarillo', unidadMedida: 'KG', categoria: 'Verduras', stockActual: 0.5, stockMinimo: 2, costoUnitario: 6 },
    { id: 3, nombre: 'Aceite vegetal', unidadMedida: 'L', categoria: 'Abarrotes', stockActual: 2, stockMinimo: 5, costoUnitario: 8 }
  ];
  const lotes: LoteResponse[] = [
    { id: 142, insumoId: 10, insumoNombre: 'Leche evaporada', unidadMedida: 'UNIDAD', cantidadDisponible: 12, fechaVencimiento: '2026-11-24', diasRestantes: 2 },
    { id: 139, insumoId: 11, insumoNombre: 'Queso fresco', unidadMedida: 'KG', cantidadDisponible: 2, fechaVencimiento: '2026-11-26', diasRestantes: 4 },
    { id: 120, insumoId: 12, insumoNombre: 'Crema de leche', unidadMedida: 'L', cantidadDisponible: 1.5, fechaVencimiento: '2026-11-20', diasRestantes: -2 },
    { id: 130, insumoId: 13, insumoNombre: 'Yogur', unidadMedida: 'L', cantidadDisponible: 3, fechaVencimiento: '2026-11-22', diasRestantes: 0 }
  ];
  let fixture: ComponentFixture<Inicio>;
  let insumoService: jasmine.SpyObj<InsumoService>;
  let loteService: jasmine.SpyObj<LoteService>;
  let reporteService: jasmine.SpyObj<ReporteService>;

  async function crear(a: InsumoResponse[] = alertas, l: LoteResponse[] = lotes): Promise<void> {
    insumoService = jasmine.createSpyObj<InsumoService>('InsumoService', ['alertasStock']);
    insumoService.alertasStock.and.returnValue(of(a));
    loteService = jasmine.createSpyObj<LoteService>('LoteService', ['porVencer']);
    loteService.porVencer.and.returnValue(of(l));
    reporteService = jasmine.createSpyObj<ReporteService>('ReporteService', ['resumenMermasMesActual']);
    reporteService.resumenMermasMesActual.and.returnValue(
      of({ anio: 2026, mes: 11, costoTotal: 412.5, cantidadMermas: 9 })
    );
    await TestBed.configureTestingModule({
      imports: [Inicio],
      providers: [
        { provide: InsumoService, useValue: insumoService },
        { provide: LoteService, useValue: loteService },
        { provide: ReporteService, useValue: reporteService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Inicio);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function elemento(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function filasAlertas(): HTMLElement[] {
    return Array.from(elemento().querySelectorAll<HTMLElement>('.alertas tr[mat-row]'));
  }

  function filasLotes(): HTMLElement[] {
    return Array.from(elemento().querySelectorAll<HTMLElement>('.por-vencer tr[mat-row]'));
  }

  function texto(fila: HTMLElement, selector: string): string {
    return fila.querySelector(selector)!.textContent!.replace(/\s+/g, ' ').trim();
  }

  it('debe pedir los lotes que vencen en 7 días', async () => {
    await crear();

    expect(loteService.porVencer).toHaveBeenCalledOnceWith(7);
    expect(insumoService.alertasStock).toHaveBeenCalledTimes(1);
  });

  it('debe mostrar en las tarjetas la cantidad de alertas y de lotes', async () => {
    await crear();

    expect(elemento().querySelector('.tarjeta-stock .tarjeta-valor')?.textContent?.trim()).toBe('3');
    expect(elemento().querySelector('.tarjeta-lotes .tarjeta-valor')?.textContent?.trim()).toBe('4');
    expect(elemento().querySelector('.tarjeta-lotes .tarjeta-titulo')?.textContent).toContain(
      'Lotes que vencen en 7 días'
    );
  });

  it('debe mostrar en la tarjeta Merma del mes el costo total del mes actual', async () => {
    await crear();

    expect(reporteService.resumenMermasMesActual).toHaveBeenCalledTimes(1);
    expect(elemento().querySelector('.tarjeta-merma .tarjeta-titulo')?.textContent).toContain('Merma del mes');
    expect(elemento().querySelector('.tarjeta-merma .tarjeta-valor')?.textContent?.trim()).toBe('S/ 412.50');
  });

  it('debe mostrar S/ 0.00 en la tarjeta cuando el mes no tiene mermas', async () => {
    reporteService = jasmine.createSpyObj<ReporteService>('ReporteService', ['resumenMermasMesActual']);
    await crear();
    reporteService.resumenMermasMesActual.and.returnValue(
      of({ anio: 2026, mes: 11, costoTotal: 0, cantidadMermas: 0 })
    );
    fixture.componentInstance.ngOnInit();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(elemento().querySelector('.tarjeta-merma .tarjeta-valor')?.textContent?.trim()).toBe('S/ 0.00');
  });

  it('debe mostrar insumo, stock, mínimo y unidad de cada alerta', async () => {
    await crear();

    expect(filasAlertas().length).toBe(3);
    expect(filasAlertas()[0].textContent).toContain('Pollo entero');
    expect(filasAlertas()[1].querySelector('.stock')?.textContent?.trim()).toBe('0.5');
    expect(filasAlertas()[2].textContent).toContain('Aceite vegetal');
    expect(filasAlertas()[2].textContent).toContain('L');
  });

  it('debe mostrar lote, insumo, cantidad con unidad y fecha de cada lote', async () => {
    await crear();

    const primero = filasLotes()[0];

    expect(texto(primero, '.numero')).toBe('L-0142');
    expect(texto(primero, '.insumo')).toBe('Leche evaporada');
    expect(texto(primero, '.cantidad')).toBe('12 und');
    expect(texto(primero, '.vence')).toBe('24/11/2026');
    expect(texto(filasLotes()[1], '.cantidad')).toBe('2 kg');
  });

  it('debe resaltar los lotes vencidos con la etiqueta Vencido', async () => {
    await crear();

    const vencido = filasLotes()[2];

    expect(vencido.classList.contains('vencido')).toBeTrue();
    expect(texto(vencido, '.vence')).toBe('20/11/2026 Vencido');
  });

  it('no debe marcar como vencidos los lotes que vencen hoy o más adelante', async () => {
    await crear();

    for (const indice of [0, 1, 3]) {
      expect(filasLotes()[indice].classList.contains('vencido')).toBeFalse();
      expect(filasLotes()[indice].querySelector('.etiqueta-vencido')).toBeNull();
    }
  });

  it('debe avisar cuando no hay insumos bajo el stock mínimo', async () => {
    await crear([], lotes);

    expect(elemento().querySelector('.vacio-alertas')?.textContent).toContain(
      'No hay insumos bajo el stock mínimo.'
    );
    expect(elemento().querySelector('.vacio-lotes')).toBeNull();
    expect(elemento().querySelector('.tarjeta-stock .tarjeta-valor')?.textContent?.trim()).toBe('0');
  });

  it('debe avisar cuando no hay lotes por vencer', async () => {
    await crear(alertas, []);

    expect(elemento().querySelector('.vacio-lotes')?.textContent).toContain(
      'No hay lotes por vencer en los próximos 7 días.'
    );
    expect(elemento().querySelector('.vacio-alertas')).toBeNull();
  });

  it('debe dejar de cargar y mostrar los estados vacíos cuando falla una consulta', async () => {
    await crear();
    insumoService.alertasStock.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(elemento().querySelector('.vacio-alertas')).toBeNull();
    expect(insumoService.alertasStock).toHaveBeenCalledTimes(2);
  });
});
