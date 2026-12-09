import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';

import { VentaResponse } from '../../../modelos/venta-response';
import { VentaService } from '../../../servicios/venta';
import { DialogoAnulacion } from './dialogo-anulacion';

describe('DialogoAnulacion', () => {
  const venta: VentaResponse = {
    id: 232,
    fechaHora: '2026-11-22T12:42:00',
    total: 63,
    estado: 'REGISTRADA',
    usuarioNombre: 'María Huamán',
    motivoAnulacion: null,
    fechaAnulacion: null,
    detalles: []
  };
  let fixture: ComponentFixture<DialogoAnulacion>;
  let ventaService: jasmine.SpyObj<VentaService>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<DialogoAnulacion, boolean>>;

  async function crear(): Promise<void> {
    ventaService = jasmine.createSpyObj<VentaService>('VentaService', ['anular']);
    dialogRef = jasmine.createSpyObj<MatDialogRef<DialogoAnulacion, boolean>>('MatDialogRef', ['close']);
    await TestBed.configureTestingModule({
      imports: [DialogoAnulacion],
      providers: [
        { provide: VentaService, useValue: ventaService },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useValue: venta }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(DialogoAnulacion);
    fixture.detectChanges();
  }

  function formulario(): DialogoAnulacion['formularioAnulacion'] {
    return (fixture.componentInstance as unknown as { formularioAnulacion: DialogoAnulacion['formularioAnulacion'] })
      .formularioAnulacion;
  }

  function enviar(): void {
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  it('debe mostrar el número de la venta en el título', async () => {
    await crear();

    expect((fixture.nativeElement as HTMLElement).querySelector('h2')?.textContent).toContain(
      'Anular venta V-0232'
    );
  });

  it('debe avisar que el stock se restituirá a sus lotes', async () => {
    await crear();

    expect((fixture.nativeElement as HTMLElement).querySelector('.aviso')?.textContent).toContain(
      'El stock de los insumos de la venta se restituirá a sus lotes.'
    );
  });

  it('debe iniciar inválido con el motivo vacío', async () => {
    await crear();

    expect(formulario().controls.motivo.hasError('required')).toBeTrue();
  });

  it('debe rechazar un motivo formado solo por espacios', async () => {
    await crear();

    formulario().controls.motivo.setValue('     ');

    expect(formulario().controls.motivo.hasError('required')).toBeTrue();
  });

  it('debe rechazar un motivo de más de 200 caracteres y aceptar uno de exactamente 200', async () => {
    await crear();

    formulario().controls.motivo.setValue('m'.repeat(201));
    expect(formulario().controls.motivo.hasError('maxlength')).toBeTrue();

    formulario().controls.motivo.setValue('m'.repeat(200));
    expect(formulario().controls.motivo.valid).toBeTrue();
  });

  it('no debe llamar al servicio cuando el motivo es inválido', async () => {
    await crear();

    enviar();

    expect(ventaService.anular).not.toHaveBeenCalled();
    expect(dialogRef.close).not.toHaveBeenCalled();
  });

  it('debe anular la venta con el motivo recortado y cerrar con true', async () => {
    await crear();
    ventaService.anular.and.returnValue(of({ ...venta, estado: 'ANULADA' }));
    formulario().controls.motivo.setValue('  Error en la cantidad del plato  ');

    enviar();

    expect(ventaService.anular).toHaveBeenCalledOnceWith(232, 'Error en la cantidad del plato');
    expect(dialogRef.close).toHaveBeenCalledWith(true);
  });

  it('debe mantener abierto el diálogo cuando el backend rechaza la anulación', async () => {
    await crear();
    ventaService.anular.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 422, error: { mensaje: 'La venta ya fue anulada.' } }))
    );
    formulario().controls.motivo.setValue('Cliente se retiró');

    enviar();

    expect(dialogRef.close).not.toHaveBeenCalled();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled
    ).toBeFalse();
  });
});
