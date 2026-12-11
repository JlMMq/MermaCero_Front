import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import { PlatoResponse } from '../../modelos/plato-response';
import { VentaResponse } from '../../modelos/venta-response';
import { PlatoService } from '../../servicios/plato';
import { VentaService } from '../../servicios/venta';
import { Caja } from './caja';

describe('Caja', () => {
  const lista: PlatoResponse[] = [
    { id: 1, nombre: 'Ají de gallina', categoria: 'Fondos', precioVenta: 28, activo: true, costoEstimado: 9.4, margen: 66.43 },
    { id: 2, nombre: 'Lomo saltado', categoria: 'Fondos', precioVenta: 35, activo: true, costoEstimado: 14.2, margen: 59.43 },
    { id: 3, nombre: 'Causa limeña', categoria: 'Entradas', precioVenta: 18, activo: true, costoEstimado: 0, margen: null },
    { id: 4, nombre: 'Chicha morada', categoria: 'Bebidas', precioVenta: 8, activo: false, costoEstimado: 2, margen: 75 },
    { id: 5, nombre: 'Ceviche', categoria: 'Entradas', precioVenta: 32, activo: true, costoEstimado: 35, margen: -9.38 }
  ];
  const mensajeStock = 'Stock insuficiente para Lomo saltado. Falta: carne de res (0.3 kg).';
  let fixture: ComponentFixture<Caja>;
  let platoService: jasmine.SpyObj<PlatoService>;
  let ventaService: jasmine.SpyObj<VentaService>;

  function respuestaVenta(total: number): VentaResponse {
    return {
      id: 40,
      fechaHora: '2026-11-22T13:45:10',
      total,
      estado: 'REGISTRADA',
      usuarioNombre: 'Rosa Quispe',
      motivoAnulacion: null,
      fechaAnulacion: null,
      detalles: [
        { id: 1, platoId: 1, platoNombre: 'Ají de gallina', cantidad: 2, precioUnitario: 28, subtotal: 56 }
      ]
    };
  }

  async function crear(): Promise<void> {
    platoService = jasmine.createSpyObj<PlatoService>('PlatoService', ['listar']);
    platoService.listar.and.returnValue(of(lista));
    ventaService = jasmine.createSpyObj<VentaService>('VentaService', ['registrar']);
    await TestBed.configureTestingModule({
      imports: [Caja],
      providers: [
        { provide: PlatoService, useValue: platoService },
        { provide: VentaService, useValue: ventaService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Caja);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function elemento(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function tarjetas(): HTMLElement[] {
    return Array.from(elemento().querySelectorAll<HTMLElement>('.plato'));
  }

  function lineas(): HTMLElement[] {
    return Array.from(elemento().querySelectorAll<HTMLElement>('.linea'));
  }

  function botonConfirmar(): HTMLButtonElement {
    return elemento().querySelector<HTMLButtonElement>('.confirmar')!;
  }

  function elegir(indice: number): void {
    tarjetas()[indice].click();
    fixture.detectChanges();
  }

  function pulsar(selector: string, indiceLinea = 0): void {
    lineas()[indiceLinea].querySelector<HTMLButtonElement>(selector)!.click();
    fixture.detectChanges();
  }

  function cantidades(): string[] {
    return lineas().map((linea) => linea.querySelector('.cantidad-valor')!.textContent!.trim());
  }

  function textoTotal(): string {
    return elemento().querySelector('.total-valor')!.textContent!.trim();
  }

  it('debe mostrar solo los platos activos y con receta', async () => {
    await crear();

    const nombres = tarjetas().map((tarjeta) => tarjeta.querySelector('.plato-nombre')!.textContent!.trim());

    expect(nombres).toEqual(['Ají de gallina', 'Lomo saltado', 'Ceviche']);
  });

  it('debe mostrar el precio de cada plato con S/ y dos decimales', async () => {
    await crear();

    const precios = tarjetas().map((tarjeta) => tarjeta.querySelector('.plato-precio')!.textContent!.trim());

    expect(precios).toEqual(['S/ 28.00', 'S/ 35.00', 'S/ 32.00']);
  });

  it('debe filtrar los platos por nombre sin distinguir tildes', async () => {
    await crear();
    const cuadro = elemento().querySelector<HTMLInputElement>('input[type="search"]')!;

    cuadro.value = 'aji';
    cuadro.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(tarjetas().length).toBe(1);
    expect(tarjetas()[0].textContent).toContain('Ají de gallina');
  });

  it('debe avisar cuando la búsqueda no encuentra platos', async () => {
    await crear();
    const cuadro = elemento().querySelector<HTMLInputElement>('input[type="search"]')!;

    cuadro.value = 'zzz';
    cuadro.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(elemento().querySelector('.platos .vacio')?.textContent).toContain(
      'No hay platos que coincidan con la búsqueda.'
    );
  });

  it('debe avisar cuando no hay platos disponibles para la venta', async () => {
    platoService = jasmine.createSpyObj<PlatoService>('PlatoService', ['listar']);
    platoService.listar.and.returnValue(of([lista[2], lista[3]]));
    ventaService = jasmine.createSpyObj<VentaService>('VentaService', ['registrar']);
    await TestBed.configureTestingModule({
      imports: [Caja],
      providers: [
        { provide: PlatoService, useValue: platoService },
        { provide: VentaService, useValue: ventaService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Caja);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(elemento().querySelector('.platos .vacio')?.textContent).toContain(
      'No hay platos disponibles para la venta.'
    );
  });

  it('debe iniciar con el pedido vacío y Confirmar venta deshabilitado', async () => {
    await crear();

    expect(lineas().length).toBe(0);
    expect(textoTotal()).toBe('S/ 0.00');
    expect(botonConfirmar().disabled).toBeTrue();
  });

  it('debe agregar al pedido el plato elegido con cantidad 1', async () => {
    await crear();

    elegir(0);

    expect(lineas().length).toBe(1);
    expect(lineas()[0].textContent).toContain('Ají de gallina');
    expect(cantidades()).toEqual(['1']);
    expect(botonConfirmar().disabled).toBeFalse();
  });

  it('debe sumar 1 a la cantidad cuando se elige el mismo plato otra vez', async () => {
    await crear();

    elegir(0);
    elegir(0);

    expect(lineas().length).toBe(1);
    expect(cantidades()).toEqual(['2']);
  });

  it('debe cambiar la cantidad con + y −', async () => {
    await crear();
    elegir(0);

    pulsar('.mas');
    pulsar('.mas');
    expect(cantidades()).toEqual(['3']);

    pulsar('.menos');
    expect(cantidades()).toEqual(['2']);
  });

  it('debe deshabilitar − cuando la cantidad es 1', async () => {
    await crear();
    elegir(0);

    expect(lineas()[0].querySelector<HTMLButtonElement>('.menos')!.disabled).toBeTrue();
  });

  it('debe quitar la línea y volver a deshabilitar Confirmar venta', async () => {
    await crear();
    elegir(0);

    pulsar('.quitar');

    expect(lineas().length).toBe(0);
    expect(botonConfirmar().disabled).toBeTrue();
  });

  it('debe mostrar el subtotal de cada línea y el total previo', async () => {
    await crear();
    elegir(0);
    elegir(0);
    elegir(1);

    const subtotales = lineas().map((linea) => linea.querySelector('.subtotal')!.textContent!.trim());

    expect(subtotales).toEqual(['S/ 56.00', 'S/ 35.00']);
    expect(textoTotal()).toBe('S/ 91.00');
  });

  it('debe enviar el pedido con platoId y cantidad de cada línea', async () => {
    await crear();
    ventaService.registrar.and.returnValue(of(respuestaVenta(91)));
    elegir(0);
    elegir(0);
    elegir(1);

    botonConfirmar().click();
    fixture.detectChanges();

    expect(ventaService.registrar).toHaveBeenCalledOnceWith({
      detalles: [
        { platoId: 1, cantidad: 2 },
        { platoId: 2, cantidad: 1 }
      ]
    });
  });

  it('debe mostrar el total del backend y limpiar el pedido cuando la venta se registra', async () => {
    await crear();
    ventaService.registrar.and.returnValue(of(respuestaVenta(95.5)));
    elegir(0);
    elegir(0);

    botonConfirmar().click();
    fixture.detectChanges();

    expect(elemento().querySelector('.resumen-total')?.textContent?.trim()).toBe('S/ 95.50');
    expect(elemento().querySelector('.resumen-usuario')?.textContent?.trim()).toBe('Rosa Quispe');
    expect(elemento().querySelector('.resumen-fecha')?.textContent?.trim()).toBe('22/11/2026 13:45');
    expect(lineas().length).toBe(0);
    expect(textoTotal()).toBe('S/ 0.00');
    expect(botonConfirmar().disabled).toBeTrue();
  });

  it('debe cerrar el resumen', async () => {
    await crear();
    ventaService.registrar.and.returnValue(of(respuestaVenta(56)));
    elegir(0);
    botonConfirmar().click();
    fixture.detectChanges();

    elemento().querySelector<HTMLButtonElement>('.cerrar-resumen')!.click();
    fixture.detectChanges();

    expect(elemento().querySelector('.resumen-venta')).toBeNull();
  });

  it('debe deshabilitar Confirmar venta mientras la venta se envía', async () => {
    await crear();
    const respuesta = new Subject<VentaResponse>();
    ventaService.registrar.and.returnValue(respuesta);
    elegir(0);

    botonConfirmar().click();
    fixture.detectChanges();
    expect(botonConfirmar().disabled).toBeTrue();

    botonConfirmar().click();
    expect(ventaService.registrar).toHaveBeenCalledTimes(1);

    respuesta.next(respuestaVenta(28));
    respuesta.complete();
    fixture.detectChanges();
    expect(elemento().querySelector('.resumen-venta')).not.toBeNull();
  });

  describe('cuando el backend responde 422 por falta de stock', () => {
    async function confirmarSinStock(): Promise<void> {
      await crear();
      ventaService.registrar.and.returnValue(
        throwError(() => new HttpErrorResponse({ status: 422, error: { mensaje: mensajeStock } }))
      );
      elegir(1);
      elegir(1);
      botonConfirmar().click();
      fixture.detectChanges();
    }

    it('debe mostrar el mensaje del faltante en un recuadro de la pantalla', async () => {
      await confirmarSinStock();

      const recuadro = elemento().querySelector('.error-stock')!;
      expect(recuadro.getAttribute('role')).toBe('alert');
      expect(recuadro.querySelector('.error-titulo')?.textContent).toContain(
        'No se pudo registrar la venta'
      );
      expect(recuadro.querySelector('.error-mensaje')?.textContent?.trim()).toBe(mensajeStock);
    });

    it('debe conservar el pedido para corregirlo', async () => {
      await confirmarSinStock();

      expect(lineas().length).toBe(1);
      expect(cantidades()).toEqual(['2']);
      expect(textoTotal()).toBe('S/ 70.00');
      expect(elemento().querySelector('.resumen-venta')).toBeNull();
    });

    it('debe volver a habilitar Confirmar venta', async () => {
      await confirmarSinStock();

      expect(botonConfirmar().disabled).toBeFalse();
    });

    it('debe ocultar el recuadro cuando se cambia el pedido', async () => {
      await confirmarSinStock();

      pulsar('.menos');

      expect(elemento().querySelector('.error-stock')).toBeNull();
    });

    it('debe ocultar el recuadro al intentar confirmar de nuevo', async () => {
      await confirmarSinStock();
      ventaService.registrar.and.returnValue(of(respuestaVenta(70)));

      botonConfirmar().click();
      fixture.detectChanges();

      expect(elemento().querySelector('.error-stock')).toBeNull();
      expect(elemento().querySelector('.resumen-venta')).not.toBeNull();
    });
  });

  it('debe mostrar un mensaje por defecto cuando el 422 no trae mensaje', async () => {
    await crear();
    ventaService.registrar.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 422, error: null }))
    );
    elegir(0);

    botonConfirmar().click();
    fixture.detectChanges();

    expect(elemento().querySelector('.error-mensaje')?.textContent?.trim()).toBe(
      'No hay stock suficiente para completar la venta.'
    );
  });

  it('no debe mostrar el recuadro de stock ante otros errores y debe conservar el pedido', async () => {
    await crear();
    ventaService.registrar.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 400, error: { mensaje: 'Solicitud inválida.' } }))
    );
    elegir(0);

    botonConfirmar().click();
    fixture.detectChanges();

    expect(elemento().querySelector('.error-stock')).toBeNull();
    expect(lineas().length).toBe(1);
    expect(botonConfirmar().disabled).toBeFalse();
  });

  it('debe dejar de cargar cuando falla la consulta de platos', async () => {
    await crear();
    platoService.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(tarjetas().length).toBe(3);
  });

  it('no debe enviar nada al confirmar con el pedido vacío', async () => {
    await crear();

    (fixture.componentInstance as unknown as { confirmar(): void }).confirmar();

    expect(ventaService.registrar).not.toHaveBeenCalled();
  });
});
