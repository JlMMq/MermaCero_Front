import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormArray } from '@angular/forms';
import { Observable, of, Subject, throwError } from 'rxjs';

import { CostoPlatoResponse } from '../../../modelos/costo-plato-response';
import { InsumoResponse } from '../../../modelos/insumo-response';
import { PlatoResponse } from '../../../modelos/plato-response';
import { InsumoService } from '../../../servicios/insumo';
import { PlatoService } from '../../../servicios/plato';
import { PanelReceta } from './panel-receta';

describe('PanelReceta', () => {
  const insumos: InsumoResponse[] = [
    { id: 1, nombre: 'Pollo entero', unidadMedida: 'KG', categoria: 'Carnes', stockActual: 10, stockMinimo: 5, costoUnitario: 12 },
    { id: 2, nombre: 'Ají amarillo', unidadMedida: 'KG', categoria: 'Verduras', stockActual: 10, stockMinimo: 5, costoUnitario: 6 },
    { id: 3, nombre: 'Leche evaporada', unidadMedida: 'UNIDAD', categoria: 'Lácteos', stockActual: 10, stockMinimo: 5, costoUnitario: 4 }
  ];
  const plato: PlatoResponse = {
    id: 10,
    nombre: 'Ají de gallina',
    categoria: 'Fondos',
    precioVenta: 28,
    activo: true,
    costoEstimado: 9.4,
    margen: 66.43
  };
  const otroPlato: PlatoResponse = { ...plato, id: 11, nombre: 'Lomo saltado' };
  const costoConReceta: CostoPlatoResponse = {
    platoId: 10,
    platoNombre: 'Ají de gallina',
    precioVenta: 28,
    costoEstimado: 9.4,
    margen: 66.43,
    detalles: [
      { insumoId: 1, insumoNombre: 'Pollo entero', unidadMedida: 'KG', cantidad: 0.2, costoUnitario: 12, subtotal: 2.4 },
      { insumoId: 2, insumoNombre: 'Ají amarillo', unidadMedida: 'KG', cantidad: 0.05, costoUnitario: 6, subtotal: 0.3 }
    ]
  };
  const costoSinReceta: CostoPlatoResponse = {
    platoId: 10,
    platoNombre: 'Ají de gallina',
    precioVenta: 28,
    costoEstimado: 0,
    margen: null,
    detalles: []
  };
  let fixture: ComponentFixture<PanelReceta>;
  let platoService: jasmine.SpyObj<PlatoService>;
  let insumoService: jasmine.SpyObj<InsumoService>;

  async function crear(costo: CostoPlatoResponse | null, platoInicial: PlatoResponse | null = plato): Promise<void> {
    platoService = jasmine.createSpyObj<PlatoService>('PlatoService', ['obtenerCosto', 'guardarReceta']);
    platoService.obtenerCosto.and.returnValue(costo ? of(costo) : of(costoSinReceta));
    insumoService = jasmine.createSpyObj<InsumoService>('InsumoService', ['listar']);
    insumoService.listar.and.returnValue(of(insumos));
    await TestBed.configureTestingModule({
      imports: [PanelReceta],
      providers: [
        { provide: PlatoService, useValue: platoService },
        { provide: InsumoService, useValue: insumoService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(PanelReceta);
    fixture.componentRef.setInput('plato', platoInicial);
    fixture.detectChanges();
  }

  function elemento(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function filas(): HTMLElement[] {
    return Array.from(elemento().querySelectorAll<HTMLElement>('.fila-receta'));
  }

  function botonGuardar(): HTMLButtonElement {
    return elemento().querySelector<HTMLButtonElement>('.guardar')!;
  }

  function detalles(): FormArray {
    return (fixture.componentInstance as unknown as { detalles: FormArray }).detalles;
  }

  function agregarFila(insumoId: number | null, cantidad: number | null): void {
    elemento().querySelector<HTMLButtonElement>('.agregar')!.click();
    fixture.detectChanges();
    const fila = detalles().at(detalles().length - 1);
    fila.patchValue({ insumoId, cantidad });
    fixture.detectChanges();
  }

  it('debe pedir seleccionar un plato mientras no haya ninguno', async () => {
    await crear(null, null);

    expect(elemento().textContent).toContain('Selecciona un plato para ver su receta.');
    expect(platoService.obtenerCosto).not.toHaveBeenCalled();
  });

  it('debe pedir el costo del plato seleccionado', async () => {
    await crear(costoConReceta);

    expect(platoService.obtenerCosto).toHaveBeenCalledOnceWith(10);
    expect(elemento().textContent).toContain('Receta: Ají de gallina');
  });

  it('debe mostrar en el editor la receta que devuelve el backend', async () => {
    await crear(costoConReceta);

    expect(filas().length).toBe(2);
    expect(detalles().getRawValue()).toEqual([
      { insumoId: 1, cantidad: 0.2 },
      { insumoId: 2, cantidad: 0.05 }
    ]);
    const unidades = Array.from(elemento().querySelectorAll('.unidad')).map((celda) => celda.textContent?.trim());
    expect(unidades).toEqual(['kg', 'kg']);
  });

  it('debe mostrar el costo y el margen exactamente como los devuelve el backend', async () => {
    const inconsistente: CostoPlatoResponse = { ...costoConReceta, costoEstimado: 7.77, margen: 55.5 };
    await crear(inconsistente);

    expect(elemento().querySelector('.resumen-costo')?.textContent?.trim()).toBe('S/ 7.77');
    expect(elemento().querySelector('.resumen-margen')?.textContent?.trim()).toBe('55.5 %');
  });

  it('debe mostrar el mensaje de plato sin receta y deshabilitar Guardar receta', async () => {
    await crear(costoSinReceta);

    expect(filas().length).toBe(0);
    expect(elemento().querySelector('.sin-receta')?.textContent).toContain(
      'Este plato aún no tiene receta registrada.'
    );
    expect(botonGuardar().disabled).toBeTrue();
  });

  it('debe mostrar "Sin receta" y "—" cuando el margen es null', async () => {
    await crear(costoSinReceta);

    expect(elemento().querySelector('.resumen-costo')?.textContent?.trim()).toBe('Sin receta');
    expect(elemento().querySelector('.resumen-margen')?.textContent?.trim()).toBe('—');
  });

  it('debe resaltar el margen cuando es negativo', async () => {
    await crear({ ...costoConReceta, costoEstimado: 30, margen: -7.14 });

    const margen = elemento().querySelector('.resumen-margen')!;
    expect(margen.classList.contains('negativo')).toBeTrue();
    expect(margen.textContent?.trim()).toBe('-7.14 %');
  });

  it('no debe resaltar el margen cuando es positivo', async () => {
    await crear(costoConReceta);

    expect(elemento().querySelector('.resumen-margen')?.classList.contains('negativo')).toBeFalse();
  });

  it('debe agregar una fila vacía y mantener Guardar receta deshabilitado mientras sea inválida', async () => {
    await crear(costoSinReceta);

    elemento().querySelector<HTMLButtonElement>('.agregar')!.click();
    fixture.detectChanges();

    expect(filas().length).toBe(1);
    expect(botonGuardar().disabled).toBeTrue();
  });

  it('debe habilitar Guardar receta cuando hay al menos un insumo válido', async () => {
    await crear(costoSinReceta);

    agregarFila(1, 0.25);

    expect(botonGuardar().disabled).toBeFalse();
  });

  it('debe quitar una fila y deshabilitar Guardar receta cuando no queda ninguna', async () => {
    await crear(costoConReceta);

    elemento().querySelectorAll<HTMLButtonElement>('.quitar')[0].click();
    fixture.detectChanges();
    expect(filas().length).toBe(1);

    elemento().querySelectorAll<HTMLButtonElement>('.quitar')[0].click();
    fixture.detectChanges();
    expect(filas().length).toBe(0);
    expect(botonGuardar().disabled).toBeTrue();
  });

  it('debe rechazar una cantidad igual a cero, negativa o con más de tres decimales', async () => {
    await crear(costoSinReceta);
    agregarFila(1, 0.5);
    const cantidad = detalles().at(0).get('cantidad')!;

    cantidad.setValue(0);
    expect(cantidad.hasError('mayorQueCero')).toBeTrue();

    cantidad.setValue(-1);
    expect(cantidad.hasError('mayorQueCero')).toBeTrue();

    cantidad.setValue(0.1234);
    expect(cantidad.hasError('maximoDecimales')).toBeTrue();

    cantidad.setValue(0.125);
    expect(cantidad.valid).toBeTrue();
  });

  it('debe exigir la cantidad', async () => {
    await crear(costoSinReceta);
    agregarFila(1, 0.5);

    detalles().at(0).get('cantidad')!.setValue(null);

    expect(detalles().at(0).get('cantidad')!.hasError('required')).toBeTrue();
  });

  it('debe rechazar el mismo insumo dos veces y deshabilitar Guardar receta', async () => {
    await crear(costoSinReceta);
    agregarFila(1, 0.5);
    agregarFila(1, 0.25);

    expect(detalles().hasError('insumoRepetido')).toBeTrue();
    expect(botonGuardar().disabled).toBeTrue();
    expect(elemento().querySelector('.repetido')?.textContent).toContain(
      'No se puede repetir un insumo en la receta.'
    );
  });

  it('debe marcar como usado un insumo que ya está en otra fila', async () => {
    await crear(costoConReceta);
    const componente = fixture.componentInstance as unknown as {
      estaUsado: (insumoId: number, fila: unknown) => boolean;
    };

    expect(componente.estaUsado(2, detalles().at(0))).toBeTrue();
    expect(componente.estaUsado(2, detalles().at(1))).toBeFalse();
    expect(componente.estaUsado(3, detalles().at(0))).toBeFalse();
  });

  it('debe guardar la receta, mostrar la respuesta y avisar a la carta', async () => {
    await crear(costoSinReceta);
    const respuesta: CostoPlatoResponse = {
      ...costoConReceta,
      costoEstimado: 5.55,
      margen: 80.18,
      detalles: [costoConReceta.detalles[0]]
    };
    platoService.guardarReceta.and.returnValue(of(respuesta));
    let avisos = 0;
    fixture.componentInstance.recetaGuardada.subscribe(() => avisos++);
    agregarFila(1, 0.2);

    botonGuardar().click();
    fixture.detectChanges();

    expect(platoService.guardarReceta).toHaveBeenCalledOnceWith(10, {
      detalles: [{ insumoId: 1, cantidad: 0.2 }]
    });
    expect(elemento().querySelector('.resumen-costo')?.textContent?.trim()).toBe('S/ 5.55');
    expect(elemento().querySelector('.resumen-margen')?.textContent?.trim()).toBe('80.18 %');
    expect(avisos).toBe(1);
  });

  it('debe conservar la edición y no avisar cuando el backend rechaza la receta', async () => {
    await crear(costoSinReceta);
    platoService.guardarReceta.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 400, error: { mensaje: 'La receta no puede estar vacía.' } }))
    );
    let avisos = 0;
    fixture.componentInstance.recetaGuardada.subscribe(() => avisos++);
    agregarFila(1, 0.2);

    botonGuardar().click();
    fixture.detectChanges();

    expect(filas().length).toBe(1);
    expect(avisos).toBe(0);
    expect(botonGuardar().disabled).toBeFalse();
  });

  it('debe descartar la edición sin aviso cuando se cambia de plato', async () => {
    await crear(costoConReceta);
    agregarFila(3, 1);
    expect(filas().length).toBe(3);
    platoService.obtenerCosto.and.returnValue(
      of({ ...costoSinReceta, platoId: 11, platoNombre: 'Lomo saltado' })
    );

    fixture.componentRef.setInput('plato', otroPlato);
    fixture.detectChanges();

    expect(platoService.obtenerCosto).toHaveBeenCalledWith(11);
    expect(filas().length).toBe(0);
    expect(elemento().textContent).toContain('Receta: Lomo saltado');
  });

  it('debe ignorar la respuesta tardía de un plato que ya no está seleccionado', async () => {
    await crear(costoConReceta, null);
    const tardia = new Subject<CostoPlatoResponse>();
    platoService.obtenerCosto.and.callFake((identificador: number): Observable<CostoPlatoResponse> =>
      identificador === 10 ? tardia : of({ ...costoSinReceta, platoId: 11, platoNombre: 'Lomo saltado' })
    );

    fixture.componentRef.setInput('plato', plato);
    fixture.detectChanges();
    fixture.componentRef.setInput('plato', otroPlato);
    fixture.detectChanges();
    tardia.next(costoConReceta);
    fixture.detectChanges();

    expect(filas().length).toBe(0);
    expect(elemento().textContent).toContain('Receta: Lomo saltado');
  });

  describe('casos límite', () => {
    function interno(): { guardar(): void; cargando: () => boolean } {
      return fixture.componentInstance as unknown as { guardar(): void; cargando: () => boolean };
    }

    it('no debe guardar cuando no hay plato seleccionado', async () => {
      await crear(costoConReceta, null);

      interno().guardar();

      expect(platoService.guardarReceta).not.toHaveBeenCalled();
    });

    it('no debe guardar una receta sin insumos y debe marcar los campos como tocados', async () => {
      await crear(costoSinReceta);

      interno().guardar();

      expect(platoService.guardarReceta).not.toHaveBeenCalled();
      expect((fixture.componentInstance as unknown as { detalles: FormArray }).detalles.touched).toBeTrue();
    });

    it('debe dejar de cargar cuando falla la consulta del costo del plato seleccionado', async () => {
      await crear(costoConReceta, null);
      platoService.obtenerCosto.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

      fixture.componentRef.setInput('plato', plato);
      fixture.detectChanges();

      expect(interno().cargando()).toBeFalse();
      expect(filas().length).toBe(0);
    });

    it('debe ignorar el error tardío de un plato que ya no está seleccionado', async () => {
      await crear(costoConReceta, null);
      const tardia = new Subject<CostoPlatoResponse>();
      platoService.obtenerCosto.and.callFake((identificador: number): Observable<CostoPlatoResponse> =>
        identificador === 10 ? tardia : new Subject<CostoPlatoResponse>()
      );

      fixture.componentRef.setInput('plato', plato);
      fixture.detectChanges();
      fixture.componentRef.setInput('plato', otroPlato);
      fixture.detectChanges();
      tardia.error(new HttpErrorResponse({ status: 500 }));

      expect(interno().cargando()).toBeTrue();
    });

    it('debe seguir funcionando cuando falla la carga de insumos', async () => {
      insumoService = jasmine.createSpyObj<InsumoService>('InsumoService', ['listar']);
      insumoService.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
      platoService = jasmine.createSpyObj<PlatoService>('PlatoService', ['obtenerCosto', 'guardarReceta']);
      platoService.obtenerCosto.and.returnValue(of(costoSinReceta));
      await TestBed.configureTestingModule({
        imports: [PanelReceta],
        providers: [
          { provide: PlatoService, useValue: platoService },
          { provide: InsumoService, useValue: insumoService }
        ]
      }).compileComponents();
      fixture = TestBed.createComponent(PanelReceta);
      fixture.componentRef.setInput('plato', plato);

      fixture.detectChanges();

      expect(filas().length).toBe(0);
    });
  });
});
