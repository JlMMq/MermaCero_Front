import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { PlatoResponse } from '../../modelos/plato-response';
import { InsumoService } from '../../servicios/insumo';
import { PlatoService } from '../../servicios/plato';
import { Carta } from './carta';

describe('Carta', () => {
  const lista: PlatoResponse[] = [
    { id: 1, nombre: 'Ají de gallina', categoria: 'Fondos', precioVenta: 28, activo: true, costoEstimado: 9.4, margen: 66.43 },
    { id: 2, nombre: 'Lomo saltado', categoria: 'Fondos', precioVenta: 35.5, activo: true, costoEstimado: 0, margen: null },
    { id: 3, nombre: 'Causa limeña', categoria: 'Entradas', precioVenta: 18, activo: false, costoEstimado: 20.5, margen: -13.89 }
  ];
  let fixture: ComponentFixture<Carta>;
  let platoService: jasmine.SpyObj<PlatoService>;
  let dialog: jasmine.SpyObj<MatDialog>;

  async function crear(): Promise<void> {
    platoService = jasmine.createSpyObj<PlatoService>('PlatoService', ['listar', 'obtenerCosto', 'guardarReceta']);
    platoService.listar.and.returnValue(of(lista));
    platoService.obtenerCosto.and.returnValue(
      of({ platoId: 1, platoNombre: 'Ají de gallina', precioVenta: 28, costoEstimado: 0, margen: null, detalles: [] })
    );
    const insumoService = jasmine.createSpyObj<InsumoService>('InsumoService', ['listar']);
    insumoService.listar.and.returnValue(of([]));
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    await TestBed.configureTestingModule({
      imports: [Carta],
      providers: [
        { provide: PlatoService, useValue: platoService },
        { provide: InsumoService, useValue: insumoService },
        { provide: MatDialog, useValue: dialog }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Carta);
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

  function textos(selector: string): string[] {
    return Array.from(elemento().querySelectorAll(selector)).map((celda) => celda.textContent?.trim() ?? '');
  }

  function responderDialogo(resultado: boolean): void {
    dialog.open.and.returnValue({ afterClosed: () => of(resultado) } as ReturnType<MatDialog['open']>);
  }

  it('debe listar los platos al iniciar', async () => {
    await crear();

    expect(platoService.listar).toHaveBeenCalledTimes(1);
    expect(filas().length).toBe(3);
  });

  it('debe mostrar el precio como moneda con S/ y dos decimales', async () => {
    await crear();

    expect(textos('td.precio')).toEqual(['S/ 28.00', 'S/ 35.50', 'S/ 18.00']);
  });

  it('debe mostrar el costo con S/ y "Sin receta" cuando el margen es null', async () => {
    await crear();

    expect(textos('td.costo')).toEqual(['S/ 9.40', 'Sin receta', 'S/ 20.50']);
  });

  it('debe mostrar el margen con % y "—" cuando es null', async () => {
    await crear();

    expect(textos('td.margen')).toEqual(['66.43 %', '—', '-13.89 %']);
  });

  it('debe resaltar en rojo solo el margen negativo', async () => {
    await crear();

    const celdas = Array.from(elemento().querySelectorAll<HTMLElement>('td.margen'));

    expect(celdas.map((celda) => celda.classList.contains('negativo'))).toEqual([false, false, true]);
  });

  it('debe marcar como inactivo el plato con activo en false', async () => {
    await crear();

    const etiquetas = elemento().querySelectorAll('.inactivo');

    expect(etiquetas.length).toBe(1);
    expect(etiquetas[0].closest('tr')?.textContent).toContain('Causa limeña');
  });

  it('debe filtrar la tabla por nombre sin distinguir tildes', async () => {
    await crear();
    const cuadro = elemento().querySelector<HTMLInputElement>('input[type="search"]')!;

    cuadro.value = 'aji';
    cuadro.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(filas().length).toBe(1);
    expect(filas()[0].textContent).toContain('Ají de gallina');
  });

  it('debe mostrar un mensaje cuando la búsqueda no encuentra platos', async () => {
    await crear();
    const cuadro = elemento().querySelector<HTMLInputElement>('input[type="search"]')!;

    cuadro.value = 'zzz';
    cuadro.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(elemento().querySelector('.vacio')?.textContent).toContain(
      'No hay platos que coincidan con la búsqueda.'
    );
  });

  it('debe pedir seleccionar un plato mientras no haya ninguno seleccionado', async () => {
    await crear();

    expect(elemento().querySelector('app-panel-receta')?.textContent).toContain(
      'Selecciona un plato para ver su receta.'
    );
    expect(platoService.obtenerCosto).not.toHaveBeenCalled();
  });

  it('debe resaltar la fila seleccionada y cargar su receta en el panel', async () => {
    await crear();

    filas()[0].click();
    fixture.detectChanges();

    expect(filas()[0].classList.contains('seleccionada')).toBeTrue();
    expect(filas()[1].classList.contains('seleccionada')).toBeFalse();
    expect(platoService.obtenerCosto).toHaveBeenCalledWith(1);
    expect(elemento().querySelector('app-panel-receta')?.textContent).toContain('Receta: Ají de gallina');
  });

  it('no debe seleccionar la fila al pulsar Editar', async () => {
    await crear();
    responderDialogo(false);

    elemento().querySelector<HTMLButtonElement>('.editar')!.click();
    fixture.detectChanges();

    expect(platoService.obtenerCosto).not.toHaveBeenCalled();
  });

  it('debe recargar la lista cuando el panel guarda una receta', async () => {
    await crear();
    filas()[0].click();
    fixture.detectChanges();
    const respuesta = {
      platoId: 1,
      platoNombre: 'Ají de gallina',
      precioVenta: 28,
      costoEstimado: 2.4,
      margen: 91.43,
      detalles: [{ insumoId: 1, insumoNombre: 'Pollo entero', unidadMedida: 'KG' as const, cantidad: 0.2, costoUnitario: 12, subtotal: 2.4 }]
    };
    platoService.guardarReceta.and.returnValue(of(respuesta));

    elemento().querySelector<HTMLButtonElement>('.agregar')!.click();
    fixture.detectChanges();
    const componente = fixture.debugElement.query((n) => n.name === 'app-panel-receta').componentInstance as {
      detalles: { at: (i: number) => { patchValue: (v: object) => void } };
    };
    componente.detalles.at(0).patchValue({ insumoId: 1, cantidad: 0.2 });
    fixture.detectChanges();
    elemento().querySelector<HTMLButtonElement>('.guardar')!.click();
    fixture.detectChanges();

    expect(platoService.guardarReceta).toHaveBeenCalledWith(1, { detalles: [{ insumoId: 1, cantidad: 0.2 }] });
    expect(platoService.listar).toHaveBeenCalledTimes(2);
  });

  it('debe recargar la lista cuando el formulario guarda un plato', async () => {
    await crear();
    responderDialogo(true);

    elemento().querySelector<HTMLButtonElement>('.nuevo')!.click();

    expect(platoService.listar).toHaveBeenCalledTimes(2);
  });

  it('no debe recargar la lista cuando se cancela el formulario', async () => {
    await crear();
    responderDialogo(false);

    elemento().querySelector<HTMLButtonElement>('.editar')!.click();

    expect(platoService.listar).toHaveBeenCalledTimes(1);
  });

  it('debe dejar de cargar cuando falla la consulta de platos', async () => {
    await crear();
    platoService.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(platoService.listar).toHaveBeenCalledTimes(2);
    expect((fixture.componentInstance as unknown as { cargando: () => boolean }).cargando()).toBeFalse();
  });

  it('debe quitar la selección cuando el plato ya no existe tras recargar', async () => {
    await crear();
    filas()[0].click();
    fixture.detectChanges();
    platoService.listar.and.returnValue(of([]));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(elemento().querySelector('.seleccionada')).toBeNull();
  });
});
