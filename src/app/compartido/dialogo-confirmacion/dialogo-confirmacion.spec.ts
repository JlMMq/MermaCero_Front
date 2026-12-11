import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

import { DialogoConfirmacion } from './dialogo-confirmacion';

describe('DialogoConfirmacion', () => {
  let fixture: ComponentFixture<DialogoConfirmacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogoConfirmacion],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: { titulo: 'Eliminar insumo', mensaje: '¿Eliminar "Sal"?', textoConfirmar: 'Eliminar' }
        }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(DialogoConfirmacion);
    fixture.detectChanges();
  });

  it('debe mostrar el título, el mensaje y el texto del botón de confirmar', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(texto).toContain('Eliminar insumo');
    expect(texto).toContain('¿Eliminar "Sal"?');
    expect(texto).toContain('Eliminar');
    expect(texto).toContain('Cancelar');
  });
});
