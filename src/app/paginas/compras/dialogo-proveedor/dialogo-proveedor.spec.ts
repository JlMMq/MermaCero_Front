import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';

import { ProveedorResponse } from '../../../modelos/proveedor-response';
import { ProveedorService } from '../../../servicios/proveedor';
import { DialogoProveedor } from './dialogo-proveedor';

describe('DialogoProveedor', () => {
  const creado: ProveedorResponse = {
    id: 7,
    ruc: '20512345678',
    razonSocial: 'Distribuidora Lima SAC',
    telefono: null,
    email: null
  };
  let fixture: ComponentFixture<DialogoProveedor>;
  let proveedorService: jasmine.SpyObj<ProveedorService>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<DialogoProveedor, ProveedorResponse>>;

  async function crear(): Promise<void> {
    proveedorService = jasmine.createSpyObj<ProveedorService>('ProveedorService', ['registrar']);
    dialogRef = jasmine.createSpyObj<MatDialogRef<DialogoProveedor, ProveedorResponse>>('MatDialogRef', ['close']);
    await TestBed.configureTestingModule({
      imports: [DialogoProveedor],
      providers: [
        { provide: ProveedorService, useValue: proveedorService },
        { provide: MatDialogRef, useValue: dialogRef }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(DialogoProveedor);
    fixture.detectChanges();
  }

  function formulario(): DialogoProveedor['formularioProveedor'] {
    return (fixture.componentInstance as unknown as { formularioProveedor: DialogoProveedor['formularioProveedor'] })
      .formularioProveedor;
  }

  function enviar(): void {
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  function llenarValido(): void {
    formulario().setValue({
      ruc: '20512345678',
      razonSocial: 'Distribuidora Lima SAC',
      telefono: '',
      email: ''
    });
  }

  it('debe iniciar inválido cuando el formulario está vacío', async () => {
    await crear();

    expect(formulario().invalid).toBeTrue();
  });

  it('debe aceptar un RUC de exactamente 11 dígitos', async () => {
    await crear();
    llenarValido();

    expect(formulario().controls.ruc.valid).toBeTrue();
  });

  it('debe rechazar un RUC con menos o más de 11 dígitos', async () => {
    await crear();
    llenarValido();

    formulario().controls.ruc.setValue('2051234567');
    expect(formulario().controls.ruc.hasError('pattern')).toBeTrue();

    formulario().controls.ruc.setValue('205123456789');
    expect(formulario().controls.ruc.hasError('pattern')).toBeTrue();
  });

  it('debe rechazar un RUC con letras', async () => {
    await crear();
    llenarValido();

    formulario().controls.ruc.setValue('2051234567A');

    expect(formulario().controls.ruc.hasError('pattern')).toBeTrue();
  });

  it('debe exigir el RUC', async () => {
    await crear();
    llenarValido();

    formulario().controls.ruc.setValue('');

    expect(formulario().controls.ruc.hasError('required')).toBeTrue();
  });

  it('debe exigir la razón social y rechazar solo espacios', async () => {
    await crear();
    llenarValido();

    formulario().controls.razonSocial.setValue('');
    expect(formulario().controls.razonSocial.hasError('required')).toBeTrue();

    formulario().controls.razonSocial.setValue('   ');
    expect(formulario().controls.razonSocial.hasError('required')).toBeTrue();
  });

  it('debe rechazar una razón social de más de 150 caracteres', async () => {
    await crear();
    llenarValido();

    formulario().controls.razonSocial.setValue('r'.repeat(151));

    expect(formulario().controls.razonSocial.hasError('maxlength')).toBeTrue();
  });

  it('debe aceptar el teléfono vacío o con formato válido', async () => {
    await crear();
    llenarValido();

    formulario().controls.telefono.setValue('');
    expect(formulario().controls.telefono.valid).toBeTrue();

    formulario().controls.telefono.setValue('+51 987 654 321');
    expect(formulario().controls.telefono.valid).toBeTrue();

    formulario().controls.telefono.setValue('01-445-6789');
    expect(formulario().controls.telefono.valid).toBeTrue();
  });

  it('debe rechazar un teléfono con letras o demasiado corto', async () => {
    await crear();
    llenarValido();

    formulario().controls.telefono.setValue('abc123');
    expect(formulario().controls.telefono.hasError('pattern')).toBeTrue();

    formulario().controls.telefono.setValue('12345');
    expect(formulario().controls.telefono.hasError('pattern')).toBeTrue();
  });

  it('debe aceptar el correo vacío o válido y rechazar uno mal formado', async () => {
    await crear();
    llenarValido();

    formulario().controls.email.setValue('');
    expect(formulario().controls.email.valid).toBeTrue();

    formulario().controls.email.setValue('ventas@distribuidora.pe');
    expect(formulario().controls.email.valid).toBeTrue();

    formulario().controls.email.setValue('no-es-un-correo');
    expect(formulario().controls.email.hasError('email')).toBeTrue();
  });

  it('no debe llamar al servicio cuando el formulario es inválido', async () => {
    await crear();

    enviar();

    expect(proveedorService.registrar).not.toHaveBeenCalled();
  });

  it('debe enviar null en el teléfono y el correo vacíos y cerrar con el proveedor creado', async () => {
    await crear();
    proveedorService.registrar.and.returnValue(of(creado));
    llenarValido();
    formulario().controls.razonSocial.setValue('  Distribuidora Lima SAC  ');

    enviar();

    expect(proveedorService.registrar).toHaveBeenCalledWith({
      ruc: '20512345678',
      razonSocial: 'Distribuidora Lima SAC',
      telefono: null,
      email: null
    });
    expect(dialogRef.close).toHaveBeenCalledWith(creado);
  });

  it('debe enviar el teléfono y el correo cuando se completan', async () => {
    await crear();
    proveedorService.registrar.and.returnValue(of(creado));
    llenarValido();
    formulario().patchValue({ telefono: '+51 987 654 321', email: 'ventas@distribuidora.pe' });

    enviar();

    expect(proveedorService.registrar).toHaveBeenCalledWith({
      ruc: '20512345678',
      razonSocial: 'Distribuidora Lima SAC',
      telefono: '+51 987 654 321',
      email: 'ventas@distribuidora.pe'
    });
  });

  it('debe mantener abierto el diálogo cuando el backend responde que el RUC ya existe', async () => {
    await crear();
    proveedorService.registrar.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'Ya existe un proveedor con ese RUC.' } }))
    );
    llenarValido();

    enviar();

    expect(dialogRef.close).not.toHaveBeenCalled();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled
    ).toBeFalse();
  });
});
