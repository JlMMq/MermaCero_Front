import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';

import { InsumoResponse } from '../../../modelos/insumo-response';
import { InsumoService } from '../../../servicios/insumo';
import { DialogoInsumo } from './dialogo-insumo';

describe('DialogoInsumo', () => {
  const existente: InsumoResponse = {
    id: 5,
    nombre: 'Arroz',
    unidadMedida: 'KG',
    categoria: 'Abarrotes',
    stockActual: 45,
    stockMinimo: 20,
    costoUnitario: 3.5
  };
  let fixture: ComponentFixture<DialogoInsumo>;
  let insumoService: jasmine.SpyObj<InsumoService>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<DialogoInsumo, boolean>>;

  async function crear(datos: InsumoResponse | null): Promise<void> {
    insumoService = jasmine.createSpyObj<InsumoService>('InsumoService', ['registrar', 'actualizar']);
    dialogRef = jasmine.createSpyObj<MatDialogRef<DialogoInsumo, boolean>>('MatDialogRef', ['close']);
    await TestBed.configureTestingModule({
      imports: [DialogoInsumo],
      providers: [
        { provide: InsumoService, useValue: insumoService },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useValue: datos }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(DialogoInsumo);
    fixture.detectChanges();
  }

  function formulario(): DialogoInsumo['formularioInsumo'] {
    return (fixture.componentInstance as unknown as { formularioInsumo: DialogoInsumo['formularioInsumo'] })
      .formularioInsumo;
  }

  function enviar(): void {
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  function llenarValido(): void {
    formulario().setValue({
      nombre: 'Papa amarilla',
      categoria: 'Verduras',
      unidadMedida: 'KG',
      stockMinimo: 15
    });
  }

  it('debe iniciar inválido cuando el formulario está vacío', async () => {
    await crear(null);

    expect(formulario().invalid).toBeTrue();
  });

  it('debe rechazar un nombre de más de 100 caracteres', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.nombre.setValue('a'.repeat(101));

    expect(formulario().controls.nombre.hasError('maxlength')).toBeTrue();
  });

  it('debe rechazar un nombre formado solo por espacios', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.nombre.setValue('   ');

    expect(formulario().controls.nombre.hasError('required')).toBeTrue();
  });

  it('debe rechazar una categoría de más de 50 caracteres', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.categoria.setValue('c'.repeat(51));

    expect(formulario().controls.categoria.hasError('maxlength')).toBeTrue();
  });

  it('debe exigir la unidad de medida', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.unidadMedida.setValue(null);

    expect(formulario().controls.unidadMedida.hasError('required')).toBeTrue();
  });

  it('debe rechazar un stock mínimo negativo y aceptar cero', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.stockMinimo.setValue(-1);
    expect(formulario().controls.stockMinimo.hasError('min')).toBeTrue();

    formulario().controls.stockMinimo.setValue(0);
    expect(formulario().controls.stockMinimo.valid).toBeTrue();
  });

  it('debe exigir el stock mínimo', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.stockMinimo.setValue(null);

    expect(formulario().controls.stockMinimo.hasError('required')).toBeTrue();
  });

  it('no debe llamar al servicio cuando el formulario es inválido', async () => {
    await crear(null);

    enviar();

    expect(insumoService.registrar).not.toHaveBeenCalled();
    expect(insumoService.actualizar).not.toHaveBeenCalled();
  });

  it('debe registrar con los valores recortados y cerrar con true', async () => {
    await crear(null);
    insumoService.registrar.and.returnValue(of(existente));
    llenarValido();
    formulario().controls.nombre.setValue('  Papa amarilla  ');

    enviar();

    expect(insumoService.registrar).toHaveBeenCalledWith({
      nombre: 'Papa amarilla',
      categoria: 'Verduras',
      unidadMedida: 'KG',
      stockMinimo: 15
    });
    expect(dialogRef.close).toHaveBeenCalledWith(true);
  });

  it('debe precargar el insumo y actualizar por su id al editar', async () => {
    await crear(existente);
    insumoService.actualizar.and.returnValue(of(existente));

    expect(formulario().getRawValue().nombre).toBe('Arroz');
    enviar();

    expect(insumoService.actualizar).toHaveBeenCalledWith(5, {
      nombre: 'Arroz',
      categoria: 'Abarrotes',
      unidadMedida: 'KG',
      stockMinimo: 20
    });
    expect(insumoService.registrar).not.toHaveBeenCalled();
  });

  it('debe mantener abierto el diálogo cuando el backend rechaza el registro', async () => {
    await crear(null);
    insumoService.registrar.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'Ya existe un insumo con ese nombre.' } }))
    );
    llenarValido();

    enviar();

    expect(dialogRef.close).not.toHaveBeenCalled();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled
    ).toBeFalse();
  });
});
