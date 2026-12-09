import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';

import { PlatoResponse } from '../../../modelos/plato-response';
import { PlatoService } from '../../../servicios/plato';
import { DialogoPlato } from './dialogo-plato';

describe('DialogoPlato', () => {
  const existente: PlatoResponse = {
    id: 3,
    nombre: 'Lomo saltado',
    categoria: 'Fondos',
    precioVenta: 35,
    activo: true,
    costoEstimado: 14.2,
    margen: 59.43
  };
  let fixture: ComponentFixture<DialogoPlato>;
  let platoService: jasmine.SpyObj<PlatoService>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<DialogoPlato, boolean>>;

  async function crear(datos: PlatoResponse | null): Promise<void> {
    platoService = jasmine.createSpyObj<PlatoService>('PlatoService', ['registrar', 'actualizar']);
    dialogRef = jasmine.createSpyObj<MatDialogRef<DialogoPlato, boolean>>('MatDialogRef', ['close']);
    await TestBed.configureTestingModule({
      imports: [DialogoPlato],
      providers: [
        { provide: PlatoService, useValue: platoService },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useValue: datos }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(DialogoPlato);
    fixture.detectChanges();
  }

  function formulario(): DialogoPlato['formularioPlato'] {
    return (fixture.componentInstance as unknown as { formularioPlato: DialogoPlato['formularioPlato'] })
      .formularioPlato;
  }

  function enviar(): void {
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  function llenarValido(): void {
    formulario().setValue({ nombre: 'Causa limeña', categoria: 'Entradas', precioVenta: 18 });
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

  it('debe exigir la categoría', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.categoria.setValue('');

    expect(formulario().controls.categoria.hasError('required')).toBeTrue();
  });

  it('debe exigir el precio', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.precioVenta.setValue(null);

    expect(formulario().controls.precioVenta.hasError('required')).toBeTrue();
  });

  it('debe rechazar un precio igual a cero o negativo', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.precioVenta.setValue(0);
    expect(formulario().controls.precioVenta.hasError('mayorQueCero')).toBeTrue();

    formulario().controls.precioVenta.setValue(-3);
    expect(formulario().controls.precioVenta.hasError('mayorQueCero')).toBeTrue();
  });

  it('debe rechazar un precio con más de dos decimales', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.precioVenta.setValue(12.345);

    expect(formulario().controls.precioVenta.hasError('maximoDecimales')).toBeTrue();
  });

  it('debe aceptar un precio con dos decimales', async () => {
    await crear(null);
    llenarValido();

    formulario().controls.precioVenta.setValue(12.5);

    expect(formulario().controls.precioVenta.valid).toBeTrue();
    expect(formulario().valid).toBeTrue();
  });

  it('no debe llamar al servicio cuando el formulario es inválido', async () => {
    await crear(null);

    enviar();

    expect(platoService.registrar).not.toHaveBeenCalled();
    expect(platoService.actualizar).not.toHaveBeenCalled();
  });

  it('debe registrar con los valores recortados y cerrar con true', async () => {
    await crear(null);
    platoService.registrar.and.returnValue(of(existente));
    llenarValido();
    formulario().controls.nombre.setValue('  Causa limeña  ');

    enviar();

    expect(platoService.registrar).toHaveBeenCalledWith({
      nombre: 'Causa limeña',
      categoria: 'Entradas',
      precioVenta: 18
    });
    expect(dialogRef.close).toHaveBeenCalledWith(true);
  });

  it('debe precargar el plato y actualizar por su id al editar', async () => {
    await crear(existente);
    platoService.actualizar.and.returnValue(of(existente));

    expect(formulario().getRawValue().nombre).toBe('Lomo saltado');
    enviar();

    expect(platoService.actualizar).toHaveBeenCalledWith(3, {
      nombre: 'Lomo saltado',
      categoria: 'Fondos',
      precioVenta: 35
    });
    expect(platoService.registrar).not.toHaveBeenCalled();
  });

  it('debe mantener abierto el diálogo cuando el backend rechaza el registro', async () => {
    await crear(null);
    platoService.registrar.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'Ya existe un plato con ese nombre.' } }))
    );
    llenarValido();

    enviar();

    expect(dialogRef.close).not.toHaveBeenCalled();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled
    ).toBeFalse();
  });
});
