import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';

import { PlatoResponse } from '../../modelos/plato-response';
import { PlatoService } from '../../servicios/plato';
import { Carta } from './carta';

describe('Carta', () => {
  const lista: PlatoResponse[] = [
    { id: 1, nombre: 'Ají de gallina', categoria: 'Fondos', precioVenta: 28, activo: true },
    { id: 2, nombre: 'Lomo saltado', categoria: 'Fondos', precioVenta: 35.5, activo: true },
    { id: 3, nombre: 'Causa limeña', categoria: 'Entradas', precioVenta: 18, activo: false }
  ];
  let fixture: ComponentFixture<Carta>;
  let platoService: jasmine.SpyObj<PlatoService>;
  let dialog: jasmine.SpyObj<MatDialog>;

  async function crear(): Promise<void> {
    platoService = jasmine.createSpyObj<PlatoService>('PlatoService', ['listar']);
    platoService.listar.and.returnValue(of(lista));
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    await TestBed.configureTestingModule({
      imports: [Carta],
      providers: [
        { provide: PlatoService, useValue: platoService },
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

    const precios = Array.from(elemento().querySelectorAll('td.precio')).map((celda) =>
      celda.textContent?.trim()
    );

    expect(precios).toEqual(['S/ 28.00', 'S/ 35.50', 'S/ 18.00']);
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

    expect(elemento().querySelector('.panel-receta')?.textContent).toContain(
      'Selecciona un plato para ver su receta.'
    );
  });

  it('debe resaltar la fila seleccionada y mostrar su receta vacía', async () => {
    await crear();

    filas()[1].click();
    fixture.detectChanges();

    expect(filas()[1].classList.contains('seleccionada')).toBeTrue();
    expect(filas()[0].classList.contains('seleccionada')).toBeFalse();
    const panel = elemento().querySelector('.panel-receta')!.textContent;
    expect(panel).toContain('Receta: Lomo saltado');
    expect(panel).toContain('Este plato aún no tiene receta registrada.');
  });

  it('no debe seleccionar la fila al pulsar Editar', async () => {
    await crear();
    responderDialogo(false);

    elemento().querySelector<HTMLButtonElement>('.editar')!.click();
    fixture.detectChanges();

    expect(elemento().querySelector('.panel-receta')?.textContent).toContain(
      'Selecciona un plato para ver su receta.'
    );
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
});
