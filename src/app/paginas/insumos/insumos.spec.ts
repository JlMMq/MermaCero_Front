import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { InsumoResponse } from '../../modelos/insumo-response';
import { InsumoService } from '../../servicios/insumo';
import { Insumos } from './insumos';

describe('Insumos', () => {
  const lista: InsumoResponse[] = [
    { id: 1, nombre: 'Arroz', unidadMedida: 'KG', categoria: 'Abarrotes', stockActual: 45, stockMinimo: 20, costoUnitario: 3 },
    { id: 2, nombre: 'Pollo entero', unidadMedida: 'KG', categoria: 'Carnes', stockActual: 3, stockMinimo: 10, costoUnitario: 12 },
    { id: 3, nombre: 'Ají amarillo', unidadMedida: 'KG', categoria: 'Verduras', stockActual: 2, stockMinimo: 2, costoUnitario: 6 }
  ];
  let fixture: ComponentFixture<Insumos>;
  let insumoService: jasmine.SpyObj<InsumoService>;
  let dialog: jasmine.SpyObj<MatDialog>;

  async function crear(): Promise<void> {
    insumoService = jasmine.createSpyObj<InsumoService>('InsumoService', ['listar', 'eliminar']);
    insumoService.listar.and.returnValue(of(lista));
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    await TestBed.configureTestingModule({
      imports: [Insumos],
      providers: [
        { provide: InsumoService, useValue: insumoService },
        { provide: MatDialog, useValue: dialog }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Insumos);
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

  function responderDialogo(resultado: boolean): void {
    dialog.open.and.returnValue({ afterClosed: () => of(resultado) } as ReturnType<MatDialog['open']>);
  }

  it('debe listar los insumos al iniciar', async () => {
    await crear();

    expect(insumoService.listar).toHaveBeenCalledTimes(1);
    expect(filas().length).toBe(3);
  });

  it('debe resaltar las filas con stock igual o menor al mínimo', async () => {
    await crear();

    const resaltadas = filas()
      .filter((fila) => fila.classList.contains('stock-bajo'))
      .map((fila) => fila.textContent);

    expect(resaltadas.length).toBe(2);
    expect(resaltadas[0]).toContain('Pollo entero');
    expect(resaltadas[1]).toContain('Ají amarillo');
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
    expect(filas()[0].textContent).toContain('Ají amarillo');
  });

  it('debe mostrar un mensaje cuando la búsqueda no encuentra insumos', async () => {
    await crear();
    const cuadro = elemento().querySelector<HTMLInputElement>('input[type="search"]')!;

    cuadro.value = 'zzz';
    cuadro.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(elemento().querySelector('.vacio')?.textContent).toContain(
      'No hay insumos que coincidan con la búsqueda.'
    );
  });

  it('no debe eliminar el insumo cuando se cancela la confirmación', async () => {
    await crear();
    responderDialogo(false);

    elemento().querySelector<HTMLButtonElement>('.eliminar')!.click();

    expect(insumoService.eliminar).not.toHaveBeenCalled();
  });

  it('debe eliminar el insumo y recargar la lista cuando se confirma', async () => {
    await crear();
    responderDialogo(true);
    insumoService.eliminar.and.returnValue(of(undefined));

    elemento().querySelector<HTMLButtonElement>('.eliminar')!.click();

    expect(insumoService.eliminar).toHaveBeenCalledWith(1);
    expect(insumoService.listar).toHaveBeenCalledTimes(2);
  });

  it('debe recargar la lista cuando el formulario guarda un insumo', async () => {
    await crear();
    responderDialogo(true);

    elemento().querySelector<HTMLButtonElement>('.nuevo')!.click();

    expect(insumoService.listar).toHaveBeenCalledTimes(2);
  });

  it('no debe recargar la lista cuando se cancela el formulario', async () => {
    await crear();
    responderDialogo(false);

    elemento().querySelector<HTMLButtonElement>('.editar')!.click();

    expect(insumoService.listar).toHaveBeenCalledTimes(1);
  });

  it('debe dejar de cargar cuando falla la consulta de insumos', async () => {
    await crear();
    insumoService.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(insumoService.listar).toHaveBeenCalledTimes(2);
  });

  it('no debe recargar la lista cuando falla la eliminación', async () => {
    await crear();
    responderDialogo(true);
    insumoService.eliminar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    elemento().querySelector<HTMLButtonElement>('.eliminar')!.click();

    expect(insumoService.listar).toHaveBeenCalledTimes(1);
  });
});
