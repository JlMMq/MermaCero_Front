import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { InsumoResponse } from '../../modelos/insumo-response';
import { LoteResponse } from '../../modelos/lote-response';
import { MermaResponse } from '../../modelos/merma-response';
import { InsumoService } from '../../servicios/insumo';
import { LoteService } from '../../servicios/lote';
import { MermaService } from '../../servicios/merma';
import { Mermas } from './mermas';

describe('Mermas', () => {
  const insumos: InsumoResponse[] = [
    { id: 10, nombre: 'Leche evaporada', unidadMedida: 'UNIDAD', categoria: 'Lácteos', stockActual: 20, stockMinimo: 5, costoUnitario: 3.8 },
    { id: 11, nombre: 'Tomate', unidadMedida: 'KG', categoria: 'Verduras', stockActual: 8, stockMinimo: 2, costoUnitario: 4 }
  ];
  const lotesLeche: LoteResponse[] = [
    { id: 142, insumoId: 10, insumoNombre: 'Leche evaporada', unidadMedida: 'UNIDAD', cantidadDisponible: 12, fechaVencimiento: '2026-11-24', diasRestantes: 2 },
    { id: 120, insumoId: 10, insumoNombre: 'Leche evaporada', unidadMedida: 'UNIDAD', cantidadDisponible: 8, fechaVencimiento: '2026-11-20', diasRestantes: -2 }
  ];
  const mermasHoy: MermaResponse[] = [
    { id: 1, insumoId: 10, insumoNombre: 'Leche evaporada', loteId: 142, unidadMedida: 'UNIDAD', cantidad: 6, motivo: 'VENCIMIENTO', costo: 22.8, fecha: '2026-11-22', usuarioNombre: 'Cocinero 1' },
    { id: 2, insumoId: 11, insumoNombre: 'Tomate', loteId: 150, unidadMedida: 'KG', cantidad: 1.5, motivo: 'ERROR_PREPARACION', costo: 6, fecha: '2026-11-22', usuarioNombre: 'Cocinero 2' }
  ];
  let fixture: ComponentFixture<Mermas>;
  let insumoService: jasmine.SpyObj<InsumoService>;
  let loteService: jasmine.SpyObj<LoteService>;
  let mermaService: jasmine.SpyObj<MermaService>;

  async function crear(mermas: MermaResponse[] = mermasHoy): Promise<void> {
    insumoService = jasmine.createSpyObj<InsumoService>('InsumoService', ['listar']);
    insumoService.listar.and.returnValue(of(insumos));
    loteService = jasmine.createSpyObj<LoteService>('LoteService', ['listarPorInsumo']);
    loteService.listarPorInsumo.and.returnValue(of(lotesLeche));
    mermaService = jasmine.createSpyObj<MermaService>('MermaService', ['listarPorFecha', 'registrar']);
    mermaService.listarPorFecha.and.returnValue(of(mermas));
    await TestBed.configureTestingModule({
      imports: [Mermas],
      providers: [
        { provide: InsumoService, useValue: insumoService },
        { provide: LoteService, useValue: loteService },
        { provide: MermaService, useValue: mermaService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Mermas);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function elemento(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function formulario(): Mermas['formularioMerma'] {
    return (fixture.componentInstance as unknown as { formularioMerma: Mermas['formularioMerma'] }).formularioMerma;
  }

  function elegirInsumo(id: number): void {
    formulario().controls.insumoId.setValue(id);
    fixture.detectChanges();
  }

  function llenarValido(cantidad = 6): void {
    elegirInsumo(10);
    formulario().controls.loteId.setValue(142);
    formulario().controls.cantidad.setValue(cantidad);
    formulario().controls.motivo.setValue('VENCIMIENTO');
    fixture.detectChanges();
  }

  function enviar(): void {
    elemento().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  function filas(): HTMLElement[] {
    return Array.from(elemento().querySelectorAll<HTMLElement>('tr[mat-row]'));
  }

  function texto(fila: HTMLElement, selector: string): string {
    return fila.querySelector(selector)!.textContent!.replace(/\s+/g, ' ').trim();
  }

  it('debe cargar los insumos y las mermas de hoy al iniciar', async () => {
    await crear();

    expect(insumoService.listar).toHaveBeenCalledTimes(1);
    expect(mermaService.listarPorFecha).toHaveBeenCalledTimes(1);
    expect(mermaService.listarPorFecha.calls.mostRecent().args[0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('debe mantener deshabilitado el lote mientras no se elige un insumo', async () => {
    await crear();

    expect(formulario().controls.loteId.disabled).toBeTrue();
    expect(loteService.listarPorInsumo).not.toHaveBeenCalled();
  });

  it('debe cargar y habilitar los lotes al elegir un insumo', async () => {
    await crear();

    elegirInsumo(10);

    expect(loteService.listarPorInsumo).toHaveBeenCalledOnceWith(10);
    expect(formulario().controls.loteId.enabled).toBeTrue();
  });

  it('debe avisar cuando el insumo no tiene lotes y mantener el lote deshabilitado', async () => {
    await crear();
    loteService.listarPorInsumo.and.returnValue(of([]));

    elegirInsumo(11);

    expect(elemento().querySelector('.sin-lotes')?.textContent).toContain(
      'Este insumo no tiene lotes disponibles.'
    );
    expect(formulario().controls.loteId.disabled).toBeTrue();
  });

  it('debe limpiar lote y cantidad al cambiar de insumo', async () => {
    await crear();
    llenarValido();

    elegirInsumo(11);

    expect(formulario().controls.loteId.value).toBeNull();
    expect(formulario().controls.cantidad.value).toBeNull();
  });

  it('debe mostrar el disponible del lote elegido', async () => {
    await crear();
    elegirInsumo(10);

    formulario().controls.loteId.setValue(142);
    fixture.detectChanges();

    expect(elemento().querySelector('.disponible')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Disponible: 12 und'
    );
  });

  it('debe exigir insumo, lote, cantidad y motivo', async () => {
    await crear();

    const { insumoId, loteId, cantidad, motivo } = formulario().controls;
    elegirInsumo(10);

    expect(insumoId.value).toBe(10);
    expect(loteId.hasError('required')).toBeTrue();
    expect(cantidad.hasError('required')).toBeTrue();
    expect(motivo.hasError('required')).toBeTrue();
    expect(formulario().invalid).toBeTrue();
  });

  it('debe exigir el insumo', async () => {
    await crear();

    expect(formulario().controls.insumoId.hasError('required')).toBeTrue();
  });

  it('debe rechazar cantidad cero o negativa', async () => {
    await crear();
    llenarValido();

    formulario().controls.cantidad.setValue(0);
    expect(formulario().controls.cantidad.hasError('mayorQueCero')).toBeTrue();

    formulario().controls.cantidad.setValue(-2);
    expect(formulario().controls.cantidad.hasError('mayorQueCero')).toBeTrue();
  });

  it('debe rechazar más de 3 decimales y aceptar exactamente 3', async () => {
    await crear();
    llenarValido();

    formulario().controls.cantidad.setValue(1.2345);
    expect(formulario().controls.cantidad.hasError('maximoDecimales')).toBeTrue();

    formulario().controls.cantidad.setValue(1.234);
    expect(formulario().controls.cantidad.valid).toBeTrue();
  });

  it('debe rechazar una cantidad mayor al disponible y aceptar la igual', async () => {
    await crear();
    llenarValido();

    formulario().controls.cantidad.setValue(12.001);
    expect(formulario().controls.cantidad.hasError('mayorQueDisponible')).toBeTrue();

    formulario().controls.cantidad.setValue(12);
    expect(formulario().controls.cantidad.valid).toBeTrue();
  });

  it('debe revalidar la cantidad al cambiar de lote', async () => {
    await crear();
    llenarValido(10);
    expect(formulario().controls.cantidad.valid).toBeTrue();

    formulario().controls.loteId.setValue(120);

    expect(formulario().controls.cantidad.hasError('mayorQueDisponible')).toBeTrue();
  });

  it('debe permitir elegir un lote vencido y marcarlo en su opción', async () => {
    await crear();
    elegirInsumo(10);

    formulario().controls.loteId.setValue(120);
    fixture.detectChanges();

    expect(formulario().controls.loteId.value).toBe(120);
    expect(fixture.componentInstance['textoOpcionLote'](lotesLeche[1])).toContain('Vencido');
  });

  it('no debe llamar al servicio cuando el formulario es inválido', async () => {
    await crear();

    enviar();

    expect(mermaService.registrar).not.toHaveBeenCalled();
  });

  it('debe enviar loteId, cantidad y motivo', async () => {
    await crear();
    mermaService.registrar.and.returnValue(of(mermasHoy[0]));
    llenarValido(6);

    enviar();

    expect(mermaService.registrar).toHaveBeenCalledOnceWith({
      loteId: 142,
      cantidad: 6,
      motivo: 'VENCIMIENTO'
    });
  });

  it('debe limpiar el formulario y recargar lotes y mermas al registrar', async () => {
    await crear();
    mermaService.registrar.and.returnValue(of(mermasHoy[0]));
    llenarValido(6);

    enviar();

    expect(formulario().controls.loteId.value).toBeNull();
    expect(formulario().controls.cantidad.value).toBeNull();
    expect(formulario().controls.motivo.value).toBeNull();
    expect(formulario().controls.insumoId.value).toBe(10);
    expect(loteService.listarPorInsumo).toHaveBeenCalledTimes(2);
    expect(mermaService.listarPorFecha).toHaveBeenCalledTimes(2);
    expect(elemento().querySelector('mat-error')).toBeNull();
  });

  it('debe conservar los datos del formulario cuando el backend rechaza la merma', async () => {
    await crear();
    mermaService.registrar.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 422, error: { mensaje: 'Cantidad mayor al disponible' } }))
    );
    llenarValido(6);

    enviar();

    expect(formulario().controls.cantidad.value).toBe(6);
    expect(formulario().controls.loteId.value).toBe(142);
    expect(mermaService.listarPorFecha).toHaveBeenCalledTimes(1);
    expect(
      elemento().querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled
    ).toBeFalse();
  });

  it('debe mostrar en la tabla insumo, cantidad, motivo, costo y quién registró', async () => {
    await crear();

    expect(filas().length).toBe(2);
    expect(elemento().querySelector('.hora')).toBeNull();
    expect(texto(filas()[0], '.insumo')).toBe('Leche evaporada');
    expect(texto(filas()[0], '.cantidad')).toBe('6 und');
    expect(texto(filas()[0], '.motivo')).toBe('Vencimiento');
    expect(texto(filas()[0], '.costo')).toBe('22.80');
    expect(texto(filas()[0], '.usuario')).toBe('Cocinero 1');
    expect(texto(filas()[1], '.cantidad')).toBe('1.5 kg');
    expect(texto(filas()[1], '.motivo')).toBe('Error de preparación');
    expect(texto(filas()[1], '.costo')).toBe('6.00');
  });

  it('debe avisar cuando no hay mermas hoy', async () => {
    await crear([]);

    expect(elemento().querySelector('.vacio')?.textContent).toContain('No hay mermas registradas hoy.');
  });

  it('debe paginar de a 10 solo cuando hay más de 10 mermas', async () => {
    await crear(Array.from({ length: 12 }, (_, i) => ({ ...mermasHoy[0], id: 100 + i })));

    expect(filas().length).toBe(10);
    expect(elemento().querySelector('mat-paginator')!.hasAttribute('hidden')).toBeFalse();
  });

  it('debe dejar de cargar cuando falla la consulta de mermas del día', async () => {
    await crear();
    mermaService.listarPorFecha.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(mermaService.listarPorFecha).toHaveBeenCalledTimes(2);
  });

  it('debe dejar el lote deshabilitado cuando falla la consulta de lotes', async () => {
    await crear();
    loteService.listarPorInsumo.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    elegirInsumo(10);

    expect(formulario().controls.loteId.disabled).toBeTrue();
  });

  it('no debe mostrar unidad mientras no hay lote elegido', async () => {
    await crear();

    expect(
      (fixture.componentInstance as unknown as { unidadLote: () => string }).unidadLote()
    ).toBe('');
  });
});
