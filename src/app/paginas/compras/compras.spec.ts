import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';

import { PROVEEDORES_FECHA } from '../../compartido/utilidades/adaptador-fecha';
import { CompraResponse } from '../../modelos/compra-response';
import { InsumoResponse } from '../../modelos/insumo-response';
import { ProveedorResponse } from '../../modelos/proveedor-response';
import { CompraService } from '../../servicios/compra';
import { InsumoService } from '../../servicios/insumo';
import { ProveedorService } from '../../servicios/proveedor';
import { Compras } from './compras';

describe('Compras', () => {
  const proveedores: ProveedorResponse[] = [
    { id: 1, ruc: '20512345678', razonSocial: 'Distribuidora Lima SAC', telefono: null, email: null },
    { id: 2, ruc: '20100070970', razonSocial: 'Abarrotes Sur SRL', telefono: null, email: null }
  ];
  const insumos: InsumoResponse[] = [
    { id: 5, nombre: 'Pollo entero', unidadMedida: 'KG', categoria: 'Carnes', stockActual: 3, stockMinimo: 10, costoUnitario: 9 },
    { id: 6, nombre: 'Leche evaporada', unidadMedida: 'UNIDAD', categoria: 'Lácteos', stockActual: 20, stockMinimo: 5, costoUnitario: 3 }
  ];
  let fixture: ComponentFixture<Compras>;
  let proveedorService: jasmine.SpyObj<ProveedorService>;
  let insumoService: jasmine.SpyObj<InsumoService>;
  let compraService: jasmine.SpyObj<CompraService>;
  let dialog: jasmine.SpyObj<MatDialog>;

  function diasDesdeHoy(dias: number): Date {
    const ahora = new Date();
    return new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + dias);
  }

  function iso(fecha: Date): string {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
  }

  async function crear(): Promise<void> {
    proveedorService = jasmine.createSpyObj<ProveedorService>('ProveedorService', ['listar']);
    proveedorService.listar.and.returnValue(of(proveedores));
    insumoService = jasmine.createSpyObj<InsumoService>('InsumoService', ['listar']);
    insumoService.listar.and.returnValue(of(insumos));
    compraService = jasmine.createSpyObj<CompraService>('CompraService', ['registrar']);
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    await TestBed.configureTestingModule({
      imports: [Compras],
      providers: [
        ...PROVEEDORES_FECHA,
        { provide: ProveedorService, useValue: proveedorService },
        { provide: InsumoService, useValue: insumoService },
        { provide: CompraService, useValue: compraService },
        { provide: MatDialog, useValue: dialog }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Compras);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function elemento(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function formulario(): Compras['formularioCompra'] {
    return (fixture.componentInstance as unknown as { formularioCompra: Compras['formularioCompra'] })
      .formularioCompra;
  }

  function botonRegistrar(): HTMLButtonElement {
    return elemento().querySelector<HTMLButtonElement>('.registrar')!;
  }

  function agregarLote(valores: { insumoId: number | null; cantidad: number | null; costoUnitario: number | null; fechaVencimiento: Date | null }): void {
    elemento().querySelector<HTMLButtonElement>('.agregar-lote')!.click();
    fixture.detectChanges();
    const fila = formulario().controls.lotes.at(formulario().controls.lotes.length - 1);
    fila.setValue(valores);
    fixture.detectChanges();
  }

  function loteValido(): { insumoId: number; cantidad: number; costoUnitario: number; fechaVencimiento: Date } {
    return { insumoId: 5, cantidad: 20, costoUnitario: 9.5, fechaVencimiento: diasDesdeHoy(5) };
  }

  function enviar(): void {
    elemento().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  function respuestaCompra(total: number): CompraResponse {
    return {
      id: 1,
      fecha: iso(diasDesdeHoy(0)),
      total,
      proveedorId: 1,
      proveedorRazonSocial: 'Distribuidora Lima SAC',
      usuarioNombre: 'Administrador',
      lotes: [
        { id: 1, insumoId: 5, insumoNombre: 'Pollo entero', unidadMedida: 'KG', cantidad: 20, costoUnitario: 9.5, fechaVencimiento: iso(diasDesdeHoy(5)) }
      ]
    };
  }

  it('debe cargar los proveedores y los insumos al iniciar', async () => {
    await crear();

    expect(proveedorService.listar).toHaveBeenCalledTimes(1);
    expect(insumoService.listar).toHaveBeenCalledTimes(1);
  });

  it('debe iniciar con la fecha de hoy y sin lotes', async () => {
    await crear();

    expect(iso(formulario().controls.fecha.value!)).toBe(iso(diasDesdeHoy(0)));
    expect(formulario().controls.lotes.length).toBe(0);
    expect(elemento().querySelector('.sin-lotes')?.textContent).toContain(
      'Agrega al menos un lote a la compra.'
    );
  });

  it('debe mantener Registrar compra deshabilitado sin lotes', async () => {
    await crear();
    formulario().controls.proveedorId.setValue(1);
    fixture.detectChanges();

    expect(formulario().controls.lotes.hasError('sinElementos')).toBeTrue();
    expect(botonRegistrar().disabled).toBeTrue();
  });

  it('debe habilitar Registrar compra con proveedor y un lote válido', async () => {
    await crear();
    formulario().controls.proveedorId.setValue(1);
    agregarLote(loteValido());

    expect(formulario().valid).toBeTrue();
    expect(botonRegistrar().disabled).toBeFalse();
  });

  it('debe exigir el proveedor', async () => {
    await crear();
    agregarLote(loteValido());

    expect(formulario().controls.proveedorId.hasError('required')).toBeTrue();
    expect(botonRegistrar().disabled).toBeTrue();
  });

  it('debe rechazar una fecha de compra futura', async () => {
    await crear();

    formulario().controls.fecha.setValue(diasDesdeHoy(1));

    expect(formulario().controls.fecha.hasError('fechaFutura')).toBeTrue();
  });

  it('debe aceptar una fecha de compra pasada', async () => {
    await crear();

    formulario().controls.fecha.setValue(diasDesdeHoy(-3));

    expect(formulario().controls.fecha.valid).toBeTrue();
  });

  it('debe exigir el insumo de cada lote', async () => {
    await crear();
    agregarLote({ ...loteValido(), insumoId: null });

    expect(formulario().controls.lotes.at(0).controls.insumoId.hasError('required')).toBeTrue();
  });

  it('debe rechazar una cantidad igual a cero o negativa', async () => {
    await crear();
    agregarLote(loteValido());
    const cantidad = formulario().controls.lotes.at(0).controls.cantidad;

    cantidad.setValue(0);
    expect(cantidad.hasError('mayorQueCero')).toBeTrue();

    cantidad.setValue(-2);
    expect(cantidad.hasError('mayorQueCero')).toBeTrue();
  });

  it('debe rechazar una cantidad con más de tres decimales y aceptar tres', async () => {
    await crear();
    agregarLote(loteValido());
    const cantidad = formulario().controls.lotes.at(0).controls.cantidad;

    cantidad.setValue(1.2345);
    expect(cantidad.hasError('maximoDecimales')).toBeTrue();

    cantidad.setValue(1.234);
    expect(cantidad.valid).toBeTrue();
  });

  it('debe rechazar un costo igual a cero o negativo', async () => {
    await crear();
    agregarLote(loteValido());
    const costo = formulario().controls.lotes.at(0).controls.costoUnitario;

    costo.setValue(0);
    expect(costo.hasError('mayorQueCero')).toBeTrue();

    costo.setValue(-1);
    expect(costo.hasError('mayorQueCero')).toBeTrue();
  });

  it('debe rechazar un costo con más de cuatro decimales y aceptar cuatro', async () => {
    await crear();
    agregarLote(loteValido());
    const costo = formulario().controls.lotes.at(0).controls.costoUnitario;

    costo.setValue(9.12345);
    expect(costo.hasError('maximoDecimales')).toBeTrue();

    costo.setValue(9.1234);
    expect(costo.valid).toBeTrue();
  });

  it('debe rechazar un vencimiento pasado y aceptar hoy', async () => {
    await crear();
    agregarLote(loteValido());
    const vencimiento = formulario().controls.lotes.at(0).controls.fechaVencimiento;

    vencimiento.setValue(diasDesdeHoy(-1));
    expect(vencimiento.hasError('fechaPasada')).toBeTrue();

    vencimiento.setValue(diasDesdeHoy(0));
    expect(vencimiento.valid).toBeTrue();
  });

  it('debe exigir el vencimiento', async () => {
    await crear();
    agregarLote({ ...loteValido(), fechaVencimiento: null });

    expect(formulario().controls.lotes.at(0).controls.fechaVencimiento.hasError('required')).toBeTrue();
  });

  it('debe permitir el mismo insumo en varios lotes', async () => {
    await crear();
    formulario().controls.proveedorId.setValue(1);
    agregarLote(loteValido());
    agregarLote({ ...loteValido(), fechaVencimiento: diasDesdeHoy(12) });

    expect(formulario().valid).toBeTrue();
  });

  it('debe quitar un lote y volver a deshabilitar Registrar compra cuando no queda ninguno', async () => {
    await crear();
    formulario().controls.proveedorId.setValue(1);
    agregarLote(loteValido());

    elemento().querySelector<HTMLButtonElement>('.quitar')!.click();
    fixture.detectChanges();

    expect(formulario().controls.lotes.length).toBe(0);
    expect(botonRegistrar().disabled).toBeTrue();
  });

  it('debe mostrar la unidad del insumo elegido junto a la cantidad', async () => {
    await crear();
    agregarLote({ ...loteValido(), insumoId: 6 });

    expect(elemento().querySelector('.unidad')?.textContent?.trim()).toBe('und');
  });

  it('debe mostrar el total previo como suma de cantidad por costo', async () => {
    await crear();
    agregarLote({ insumoId: 5, cantidad: 20, costoUnitario: 9.5, fechaVencimiento: diasDesdeHoy(5) });
    agregarLote({ insumoId: 6, cantidad: 48, costoUnitario: 3.8, fechaVencimiento: diasDesdeHoy(60) });
    agregarLote({ insumoId: 5, cantidad: 5, costoUnitario: 7, fechaVencimiento: diasDesdeHoy(7) });

    expect(elemento().querySelector('.total-valor')?.textContent?.trim()).toBe('S/ 407.40');
  });

  it('debe enviar la compra con fechas yyyy-MM-dd y los lotes del formulario', async () => {
    await crear();
    compraService.registrar.and.returnValue(of(respuestaCompra(190)));
    formulario().controls.proveedorId.setValue(1);
    agregarLote(loteValido());

    enviar();

    expect(compraService.registrar).toHaveBeenCalledOnceWith({
      proveedorId: 1,
      fecha: iso(diasDesdeHoy(0)),
      lotes: [{ insumoId: 5, cantidad: 20, costoUnitario: 9.5, fechaVencimiento: iso(diasDesdeHoy(5)) }]
    });
  });

  it('no debe enviar la compra cuando el formulario es inválido', async () => {
    await crear();

    enviar();

    expect(compraService.registrar).not.toHaveBeenCalled();
  });

  it('debe mostrar el total que devuelve el backend, no el calculado en pantalla', async () => {
    await crear();
    compraService.registrar.and.returnValue(of(respuestaCompra(191.25)));
    formulario().controls.proveedorId.setValue(1);
    agregarLote(loteValido());

    enviar();

    expect(elemento().querySelector('.resumen-total')?.textContent?.trim()).toBe('S/ 191.25');
    expect(elemento().querySelector('.resumen-proveedor')?.textContent?.trim()).toBe('Distribuidora Lima SAC');
    expect(elemento().querySelector('.resumen-lotes')?.textContent?.trim()).toBe('1');
  });

  it('debe limpiar el formulario después de registrar', async () => {
    await crear();
    compraService.registrar.and.returnValue(of(respuestaCompra(190)));
    formulario().controls.proveedorId.setValue(1);
    formulario().controls.fecha.setValue(diasDesdeHoy(-4));
    agregarLote(loteValido());

    enviar();

    expect(formulario().controls.lotes.length).toBe(0);
    expect(formulario().controls.proveedorId.value).toBeNull();
    expect(iso(formulario().controls.fecha.value!)).toBe(iso(diasDesdeHoy(0)));
    expect(elemento().querySelector('.total-valor')?.textContent?.trim()).toBe('S/ 0.00');
    expect(botonRegistrar().disabled).toBeTrue();
  });

  it('debe conservar el formulario y no mostrar resumen cuando el backend rechaza la compra', async () => {
    await crear();
    compraService.registrar.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 400, error: { mensaje: 'La fecha de vencimiento no puede ser pasada.' } }))
    );
    formulario().controls.proveedorId.setValue(1);
    agregarLote(loteValido());

    enviar();

    expect(formulario().controls.lotes.length).toBe(1);
    expect(formulario().controls.proveedorId.value).toBe(1);
    expect(elemento().querySelector('.resumen-compra')).toBeNull();
    expect(botonRegistrar().disabled).toBeFalse();
  });

  it('debe cerrar el resumen', async () => {
    await crear();
    compraService.registrar.and.returnValue(of(respuestaCompra(190)));
    formulario().controls.proveedorId.setValue(1);
    agregarLote(loteValido());
    enviar();

    elemento().querySelector<HTMLButtonElement>('.cerrar-resumen')!.click();
    fixture.detectChanges();

    expect(elemento().querySelector('.resumen-compra')).toBeNull();
  });

  it('debe recargar los proveedores y elegir el nuevo cuando el diálogo registra uno', async () => {
    await crear();
    const nuevo: ProveedorResponse = { id: 9, ruc: '20999999999', razonSocial: 'Frutas del Norte SA', telefono: null, email: null };
    dialog.open.and.returnValue({ afterClosed: () => of(nuevo) } as ReturnType<MatDialog['open']>);
    proveedorService.listar.and.returnValue(of([...proveedores, nuevo]));

    elemento().querySelector<HTMLButtonElement>('.nuevo-proveedor')!.click();

    expect(proveedorService.listar).toHaveBeenCalledTimes(2);
    expect(formulario().controls.proveedorId.value).toBe(9);
  });

  it('no debe recargar los proveedores cuando se cancela el diálogo', async () => {
    await crear();
    dialog.open.and.returnValue({ afterClosed: () => of(undefined) } as ReturnType<MatDialog['open']>);

    elemento().querySelector<HTMLButtonElement>('.nuevo-proveedor')!.click();

    expect(proveedorService.listar).toHaveBeenCalledTimes(1);
  });

  it('debe seguir funcionando cuando falla la carga de proveedores', async () => {
    await crear();
    proveedorService.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(proveedorService.listar).toHaveBeenCalledTimes(2);
  });

  it('debe seguir funcionando cuando falla la carga de insumos', async () => {
    await crear();
    insumoService.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(insumoService.listar).toHaveBeenCalledTimes(2);
  });
});
