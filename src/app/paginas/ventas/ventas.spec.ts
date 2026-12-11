import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { VentaResponse } from '../../modelos/venta-response';
import { VentaService } from '../../servicios/venta';
import { Ventas } from './ventas';

describe('Ventas', () => {
  let fixture: ComponentFixture<Ventas>;
  let ventaService: jasmine.SpyObj<VentaService>;
  let dialog: jasmine.SpyObj<MatDialog>;

  function iso(fecha: Date): string {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
  }

  function diasDesdeHoy(dias: number): Date {
    const ahora = new Date();
    return new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + dias);
  }

  function venta(id: number, hora: string, estado: 'REGISTRADA' | 'ANULADA', dias = 0, total = 100): VentaResponse {
    return {
      id,
      fechaHora: `${iso(diasDesdeHoy(dias))}T${hora}:00`,
      total,
      estado,
      usuarioNombre: 'María Huamán',
      motivoAnulacion: estado === 'ANULADA' ? 'Error en la cantidad del plato' : null,
      fechaAnulacion: estado === 'ANULADA' ? `${iso(diasDesdeHoy(dias))}T14:00:00` : null,
      detalles: []
    };
  }

  const deHoy: VentaResponse[] = [
    venta(231, '12:10', 'REGISTRADA', 0, 115),
    venta(232, '12:42', 'REGISTRADA', 0, 63),
    venta(233, '13:05', 'ANULADA', 0, 35)
  ];

  async function crear(ventas: VentaResponse[] = deHoy): Promise<void> {
    ventaService = jasmine.createSpyObj<VentaService>('VentaService', ['listarPorFecha']);
    ventaService.listarPorFecha.and.returnValue(of(ventas));
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    await TestBed.configureTestingModule({
      imports: [Ventas],
      providers: [
        { provide: VentaService, useValue: ventaService },
        { provide: MatDialog, useValue: dialog }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Ventas);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function elemento(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function filas(): HTMLElement[] {
    return Array.from(elemento().querySelectorAll<HTMLElement>('tr[mat-row]'));
  }

  function texto(fila: HTMLElement, selector: string): string {
    return fila.querySelector(selector)!.textContent!.trim();
  }

  function controlFecha(): Ventas['controlFecha'] {
    return (fixture.componentInstance as unknown as { controlFecha: Ventas['controlFecha'] }).controlFecha;
  }

  function responderDialogo(resultado: boolean): void {
    dialog.open.and.returnValue({ afterClosed: () => of(resultado) } as ReturnType<MatDialog['open']>);
  }

  it('debe cargar las ventas de hoy al iniciar', async () => {
    await crear();

    expect(ventaService.listarPorFecha).toHaveBeenCalledOnceWith(iso(diasDesdeHoy(0)));
    expect(filas().length).toBe(3);
  });

  it('debe mostrar número, hora, cajero, total y estado de cada venta', async () => {
    await crear();

    const primera = filas()[0];

    expect(texto(primera, '.numero')).toBe('V-0231');
    expect(texto(primera, '.hora')).toBe('12:10');
    expect(texto(primera, '.cajero')).toBe('María Huamán');
    expect(texto(primera, '.total')).toBe('S/ 115.00');
    expect(texto(primera, '.estado')).toBe('REGISTRADA');
  });

  it('debe distinguir la venta anulada y mostrar su motivo', async () => {
    await crear();

    const anulada = filas()[2];

    expect(anulada.classList.contains('anulada')).toBeTrue();
    expect(filas()[0].classList.contains('anulada')).toBeFalse();
    expect(texto(anulada, '.estado')).toContain('ANULADA');
    expect(texto(anulada, '.motivo')).toBe('Motivo: Error en la cantidad del plato');
  });

  it('debe mostrar el botón Anular solo en las ventas REGISTRADAS de hoy', async () => {
    await crear();

    const tieneBoton = filas().map((fila) => fila.querySelector('.anular') !== null);

    expect(tieneBoton).toEqual([true, true, false]);
    expect(texto(filas()[2], '.sin-accion')).toBe('—');
  });

  it('no debe mostrar el botón Anular en ventas REGISTRADAS de otro día', async () => {
    await crear([venta(200, '10:00', 'REGISTRADA', -1)]);

    expect(elemento().querySelector('.anular')).toBeNull();
    expect(texto(filas()[0], '.sin-accion')).toBe('—');
  });

  it('debe abrir el diálogo de anulación con la venta elegida', async () => {
    await crear();
    responderDialogo(false);

    filas()[1].querySelector<HTMLButtonElement>('.anular')!.click();

    expect(dialog.open.calls.mostRecent().args[1]?.data).toEqual(deHoy[1]);
  });

  it('debe recargar la lista de la fecha consultada cuando se anula la venta', async () => {
    await crear();
    responderDialogo(true);

    filas()[0].querySelector<HTMLButtonElement>('.anular')!.click();

    expect(ventaService.listarPorFecha).toHaveBeenCalledTimes(2);
    expect(ventaService.listarPorFecha.calls.mostRecent().args[0]).toBe(iso(diasDesdeHoy(0)));
  });

  it('no debe recargar la lista cuando se cancela la anulación', async () => {
    await crear();
    responderDialogo(false);

    filas()[0].querySelector<HTMLButtonElement>('.anular')!.click();

    expect(ventaService.listarPorFecha).toHaveBeenCalledTimes(1);
  });

  it('debe consultar las ventas de la fecha elegida en formato yyyy-MM-dd', async () => {
    await crear();

    controlFecha().setValue(new Date(2026, 10, 20));
    elemento().querySelector<HTMLButtonElement>('.consultar')!.click();

    expect(ventaService.listarPorFecha).toHaveBeenCalledTimes(2);
    expect(ventaService.listarPorFecha.calls.mostRecent().args[0]).toBe('2026-11-20');
  });

  it('debe recargar la misma fecha consultada después de anular', async () => {
    await crear();
    controlFecha().setValue(new Date(2026, 10, 20));
    elemento().querySelector<HTMLButtonElement>('.consultar')!.click();
    ventaService.listarPorFecha.and.returnValue(of([venta(10, '09:00', 'REGISTRADA', 0)]));
    fixture.detectChanges();
    responderDialogo(true);

    filas()[0].querySelector<HTMLButtonElement>('.anular')!.click();

    expect(ventaService.listarPorFecha.calls.mostRecent().args[0]).toBe('2026-11-20');
  });

  it('no debe consultar cuando la fecha es futura', async () => {
    await crear();

    controlFecha().setValue(diasDesdeHoy(1));
    elemento().querySelector<HTMLButtonElement>('.consultar')!.click();

    expect(controlFecha().hasError('fechaFutura')).toBeTrue();
    expect(ventaService.listarPorFecha).toHaveBeenCalledTimes(1);
  });

  it('no debe consultar cuando no hay fecha', async () => {
    await crear();

    controlFecha().setValue(null);
    elemento().querySelector<HTMLButtonElement>('.consultar')!.click();

    expect(controlFecha().hasError('required')).toBeTrue();
    expect(ventaService.listarPorFecha).toHaveBeenCalledTimes(1);
  });

  it('debe avisar cuando no hay ventas en la fecha', async () => {
    await crear([]);

    expect(elemento().querySelector('.vacio')?.textContent).toContain(
      'No hay ventas registradas en la fecha seleccionada.'
    );
  });

  it('debe paginar de a 10 cuando hay más de 10 ventas', async () => {
    const muchas = Array.from({ length: 12 }, (_, indice) => venta(300 + indice, '11:00', 'REGISTRADA'));
    await crear(muchas);

    expect(filas().length).toBe(10);
    expect(elemento().querySelector('mat-paginator')!.hasAttribute('hidden')).toBeFalse();
  });

  it('debe ocultar el paginador cuando hay 10 ventas o menos', async () => {
    await crear();

    expect(elemento().querySelector('mat-paginator')!.hasAttribute('hidden')).toBeTrue();
  });

  it('debe dejar de cargar cuando falla la consulta de ventas', async () => {
    await crear();
    ventaService.listarPorFecha.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(ventaService.listarPorFecha).toHaveBeenCalledTimes(2);
  });
});
