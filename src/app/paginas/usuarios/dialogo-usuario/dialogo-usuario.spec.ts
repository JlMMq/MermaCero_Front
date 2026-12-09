import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';

import { UsuarioResponse } from '../../../modelos/usuario-response';
import { UsuarioService } from '../../../servicios/usuario';
import { DialogoUsuario } from './dialogo-usuario';

describe('DialogoUsuario', () => {
  const existente: UsuarioResponse = {
    id: 4,
    nombre: 'Pedro Ríos',
    email: 'cocina2@restaurante.pe',
    rol: 'COCINERO',
    activo: false
  };
  let fixture: ComponentFixture<DialogoUsuario>;
  let usuarioService: jasmine.SpyObj<UsuarioService>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<DialogoUsuario, boolean>>;

  async function crear(datos: UsuarioResponse | null): Promise<void> {
    usuarioService = jasmine.createSpyObj<UsuarioService>('UsuarioService', ['registrar', 'actualizar']);
    dialogRef = jasmine.createSpyObj<MatDialogRef<DialogoUsuario, boolean>>('MatDialogRef', ['close']);
    await TestBed.configureTestingModule({
      imports: [DialogoUsuario],
      providers: [
        { provide: UsuarioService, useValue: usuarioService },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useValue: datos }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(DialogoUsuario);
    fixture.detectChanges();
  }

  function formulario(): DialogoUsuario['formularioUsuario'] {
    return (fixture.componentInstance as unknown as { formularioUsuario: DialogoUsuario['formularioUsuario'] })
      .formularioUsuario;
  }

  function enviar(): void {
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  function llenar(password: string): void {
    formulario().setValue({
      nombre: '  Ana Torres ',
      email: 'admin@restaurante.pe',
      rol: 'ADMINISTRADOR',
      password
    });
  }

  describe('al crear', () => {
    beforeEach(async () => crear(null));

    it('debe titularse Nuevo usuario', () => {
      expect((fixture.nativeElement as HTMLElement).querySelector('h2')?.textContent).toContain('Nuevo usuario');
    });

    it('debe iniciar inválido con todos los campos vacíos', () => {
      const { nombre, email, rol, password } = formulario().controls;

      expect(nombre.hasError('required')).toBeTrue();
      expect(email.hasError('required')).toBeTrue();
      expect(rol.hasError('required')).toBeTrue();
      expect(password.hasError('required')).toBeTrue();
    });

    it('debe rechazar un nombre formado solo por espacios', () => {
      formulario().controls.nombre.setValue('   ');

      expect(formulario().controls.nombre.hasError('required')).toBeTrue();
    });

    it('debe rechazar un correo sin formato válido', () => {
      formulario().controls.email.setValue('no-es-correo');

      expect(formulario().controls.email.hasError('email')).toBeTrue();
    });

    it('debe exigir contraseña de al menos 8 caracteres', () => {
      formulario().controls.password.setValue('1234567');
      expect(formulario().controls.password.hasError('minlength')).toBeTrue();

      formulario().controls.password.setValue('12345678');
      expect(formulario().controls.password.valid).toBeTrue();
    });

    it('debe admitir contraseña de hasta 72 caracteres y rechazar 73', () => {
      formulario().controls.password.setValue('p'.repeat(72));
      expect(formulario().controls.password.valid).toBeTrue();

      formulario().controls.password.setValue('p'.repeat(73));
      expect(formulario().controls.password.hasError('maxlength')).toBeTrue();
    });

    it('debe respetar los máximos de nombre (100) y correo (120)', () => {
      formulario().controls.nombre.setValue('n'.repeat(101));
      formulario().controls.email.setValue(`${'e'.repeat(116)}@a.pe`);

      expect(formulario().controls.nombre.hasError('maxlength')).toBeTrue();
      expect(formulario().controls.email.hasError('maxlength')).toBeTrue();
    });

    it('no debe llamar al servicio cuando el formulario es inválido', () => {
      enviar();

      expect(usuarioService.registrar).not.toHaveBeenCalled();
    });

    it('debe registrar con los datos recortados, activo en true y cerrar con true', () => {
      usuarioService.registrar.and.returnValue(of({ ...existente, id: 9 }));
      llenar('clave-segura-1');

      enviar();

      expect(usuarioService.registrar).toHaveBeenCalledOnceWith({
        nombre: 'Ana Torres',
        email: 'admin@restaurante.pe',
        rol: 'ADMINISTRADOR',
        activo: true,
        password: 'clave-segura-1'
      });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('debe mantener abierto el diálogo cuando el backend responde 409', () => {
      usuarioService.registrar.and.returnValue(
        throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'Correo ya registrado' } }))
      );
      llenar('clave-segura-1');

      enviar();

      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(
        (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled
      ).toBeFalse();
    });
  });

  describe('al editar', () => {
    beforeEach(async () => crear(existente));

    it('debe titularse Editar usuario y precargar los datos', () => {
      expect((fixture.nativeElement as HTMLElement).querySelector('h2')?.textContent).toContain('Editar usuario');
      expect(formulario().getRawValue()).toEqual({
        nombre: 'Pedro Ríos',
        email: 'cocina2@restaurante.pe',
        rol: 'COCINERO',
        password: ''
      });
    });

    it('debe aceptar la contraseña vacía', () => {
      expect(formulario().controls.password.valid).toBeTrue();
      expect(formulario().valid).toBeTrue();
    });

    it('debe exigir 8 caracteres si se escribe una contraseña nueva', () => {
      formulario().controls.password.setValue('corta');

      expect(formulario().controls.password.hasError('minlength')).toBeTrue();
    });

    it('debe actualizar sin el campo password cuando está vacía y conservar activo', () => {
      usuarioService.actualizar.and.returnValue(of(existente));

      enviar();

      expect(usuarioService.actualizar).toHaveBeenCalledOnceWith(4, {
        nombre: 'Pedro Ríos',
        email: 'cocina2@restaurante.pe',
        rol: 'COCINERO',
        activo: false
      });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('debe actualizar con la contraseña nueva cuando se escribe', () => {
      usuarioService.actualizar.and.returnValue(of(existente));
      formulario().controls.password.setValue('nueva-clave-9');

      enviar();

      expect(usuarioService.actualizar.calls.mostRecent().args[1].password).toBe('nueva-clave-9');
    });

    it('debe mantener abierto el diálogo cuando el backend responde 422', () => {
      usuarioService.actualizar.and.returnValue(
        throwError(() => new HttpErrorResponse({ status: 422, error: { mensaje: 'No puedes cambiar tu rol' } }))
      );

      enviar();

      expect(dialogRef.close).not.toHaveBeenCalled();
    });
  });
});
