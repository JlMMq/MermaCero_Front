import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, Subject, throwError } from 'rxjs';

import { ReporteMermasResponse } from '../../modelos/reporte-mermas-response';
import { ReporteService } from '../../servicios/reporte';
import { ReporteMermas } from './reporte-mermas';

describe('ReporteMermas', () => {
  const reporte: ReporteMermasResponse = {
    desde: '2026-11-01',
    hasta: '2026-11-22',
    costoTotal: 412.5,
    filas: [
      { insumoId: 1, insumoNombre: 'Leche evaporada', unidadMedida: 'UNIDAD', motivo: 'VENCIMIENTO', cantidad: 30, costo: 114 },
      { insumoId: 2, insumoNombre: 'Pollo entero', unidadMedida: 'KG', motivo: 'DETERIORO', cantidad: 6.2, costo: 58.9 },
      { insumoId: 3, insumoNombre: 'Tomate', unidadMedida: 'KG', motivo: 'ERROR_PREPARACION', cantidad: 12, costo: 48 }
    ],
    porMotivo: [
      { motivo: 'VENCIMIENTO', costo: 210 },
      { motivo: 'DETERIORO', costo: 120 },
      { motivo: 'ERROR_PREPARACION', costo: 60 },
      { motivo: 'OTRO', costo: 22.5 }
    ]
  };
  let fixture: ComponentFixture<ReporteMermas>;
  let reporteService: jasmine.SpyObj<ReporteService>;

  function iso(fecha: Date): string {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
  }

  async function crear(respuesta: ReporteMermasResponse = reporte): Promise<void> {
    reporteService = jasmine.createSpyObj<ReporteService>('ReporteService', ['mermas']);
    reporteService.mermas.and.returnValue(of(respuesta));
    await TestBed.configureTestingModule({
      imports: [ReporteMermas],
      providers: [{ provide: ReporteService, useValue: reporteService }]
    }).compileComponents();
    fixture = TestBed.createComponent(ReporteMermas);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function elemento(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function formulario(): ReporteMermas['formularioRango'] {
    return (fixture.componentInstance as unknown as { formularioRango: ReporteMermas['formularioRango'] })
      .formularioRango;
  }

  function consultar(): void {
    elemento().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  function filas(): HTMLElement[] {
    return Array.from(elemento().querySelectorAll<HTMLElement>('tr[mat-row]'));
  }

  function texto(fila: HTMLElement, selector: string): string {
    return fila.querySelector(selector)!.textContent!.replace(/\s+/g, ' ').trim();
  }

  function datosGrafico(): { labels: unknown[]; datasets: { data: unknown[] }[] } {
    return (fixture.componentInstance as unknown as {
      datosGrafico: () => { labels: unknown[]; datasets: { data: unknown[] }[] };
    }).datosGrafico();
  }

  it('debe consultar al iniciar el rango del mes en curso hasta hoy', async () => {
    await crear();

    const ahora = new Date();
    const primero = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());

    expect(reporteService.mermas).toHaveBeenCalledOnceWith(iso(primero), iso(hoy));
  });

  it('debe consultar el rango elegido en formato yyyy-MM-dd', async () => {
    await crear();

    formulario().setValue({ desde: new Date(2026, 9, 1), hasta: new Date(2026, 9, 31) });
    consultar();

    expect(reporteService.mermas).toHaveBeenCalledTimes(2);
    expect(reporteService.mermas.calls.mostRecent().args).toEqual(['2026-10-01', '2026-10-31']);
  });

  it('no debe consultar cuando desde es posterior a hasta', async () => {
    await crear();

    formulario().setValue({ desde: new Date(2026, 9, 31), hasta: new Date(2026, 9, 1) });
    consultar();

    expect(formulario().hasError('rangoInvertido')).toBeTrue();
    expect(reporteService.mermas).toHaveBeenCalledTimes(1);
    expect(elemento().querySelector('.error-rango')?.textContent).toContain(
      'La fecha inicial no puede ser posterior a la final'
    );
  });

  it('debe permitir consultar un rango de un solo día', async () => {
    await crear();

    formulario().setValue({ desde: new Date(2026, 9, 15), hasta: new Date(2026, 9, 15) });
    consultar();

    expect(reporteService.mermas.calls.mostRecent().args).toEqual(['2026-10-15', '2026-10-15']);
  });

  it('no debe consultar con fechas futuras ni vacías', async () => {
    await crear();
    const manana = new Date();
    manana.setDate(manana.getDate() + 1);

    formulario().setValue({ desde: new Date(2026, 9, 1), hasta: manana });
    consultar();
    expect(formulario().controls.hasta.hasError('fechaFutura')).toBeTrue();

    formulario().setValue({ desde: null, hasta: new Date(2026, 9, 1) });
    consultar();
    expect(formulario().controls.desde.hasError('required')).toBeTrue();

    expect(reporteService.mermas).toHaveBeenCalledTimes(1);
  });

  it('debe mostrar insumo, motivo legible, cantidad con unidad y costo de cada fila', async () => {
    await crear();

    expect(filas().length).toBe(3);
    expect(texto(filas()[0], '.insumo')).toBe('Leche evaporada');
    expect(texto(filas()[0], '.motivo')).toBe('Vencimiento');
    expect(texto(filas()[0], '.cantidad')).toBe('30 und');
    expect(texto(filas()[0], '.costo')).toBe('114.00');
    expect(texto(filas()[1], '.cantidad')).toBe('6.2 kg');
    expect(texto(filas()[2], '.motivo')).toBe('Error de preparación');
  });

  it('debe mostrar el total del periodo con el costoTotal del backend', async () => {
    await crear();

    expect(texto(elemento().querySelector<HTMLElement>('.total')!, '.total-valor')).toBe('S/ 412.50');
  });

  it('debe armar el gráfico con porMotivo tal cual, con etiquetas legibles', async () => {
    await crear();

    const datos = datosGrafico();

    expect(datos.labels).toEqual(['Vencimiento', 'Deterioro', 'Error de preparación', 'Otro']);
    expect(datos.datasets[0].data).toEqual([210, 120, 60, 22.5]);
    expect(elemento().querySelector('canvas')).not.toBeNull();
    expect(elemento().querySelector('.grafico')!.getAttribute('aria-label')).toContain(
      'Vencimiento S/ 210.00'
    );
  });

  it('debe avisar cuando no hay mermas en el rango y ocultar gráfico, tabla y total', async () => {
    await crear({ desde: '2026-11-01', hasta: '2026-11-22', costoTotal: 0, filas: [], porMotivo: [] });

    expect(elemento().querySelector('.vacio')?.textContent).toContain(
      'No hay mermas registradas en el rango seleccionado.'
    );
    expect(elemento().querySelector('canvas')).toBeNull();
    expect(elemento().querySelector('table')).toBeNull();
    expect(elemento().querySelector('.total')).toBeNull();
  });

  describe('casos límite', () => {
    it('no debe mostrar datos ni gráfico mientras no hay reporte', async () => {
      await crear();
      reporteService.mermas.and.returnValue(new Subject<ReporteMermasResponse>());
      const instancia = TestBed.createComponent(ReporteMermas);
      instancia.detectChanges();
      const interna = instancia.componentInstance as unknown as {
        datosGrafico: () => { labels: unknown[] };
        descripcionGrafico: () => string;
        hayDatos: () => boolean;
      };

      expect(interna.hayDatos()).toBeFalse();
      expect(interna.datosGrafico().labels).toEqual([]);
      expect(interna.descripcionGrafico()).toBe('Costo de merma por motivo: ');
    });

    it('no debe consultar cuando falta alguna fecha al iniciar', async () => {
      await crear();
      formulario().setValue({ desde: null, hasta: null });

      fixture.componentInstance.ngOnInit();

      expect(reporteService.mermas).toHaveBeenCalledTimes(1);
    });

    it('no debe mostrar nada cuando falla la consulta', async () => {
      await crear();
      reporteService.mermas.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

      consultar();

      expect(filas().length).toBe(3);
    });

    it('debe formatear el costo del tooltip con S/ y dos decimales', async () => {
      await crear();
      const opciones = (fixture.componentInstance as unknown as {
        opcionesGrafico: { plugins: { tooltip: { callbacks: { label: (c: { parsed: { x: number } }) => string } } } };
      }).opcionesGrafico;

      expect(opciones.plugins.tooltip.callbacks.label({ parsed: { x: 22.5 } })).toBe('S/ 22.50');
    });
  });
});
