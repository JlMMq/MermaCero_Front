import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { UsuarioResponse } from '../../modelos/usuario-response';
import { UsuarioService } from '../../servicios/usuario';
import { Usuarios } from './usuarios';

describe('Usuarios', () => {
  const lista: UsuarioResponse[] = [
    { id: 1, nombre: 'Ana Torres', email: 'admin@restaurante.pe', rol: 'ADMINISTRADOR', activo: true },
    { id: 2, nombre: 'Luis Quispe', email: 'cocina1@restaurante.pe', rol: 'COCINERO', activo: true },
    { id: 3, nombre: 'María Huamán', email: 'caja@restaurante.pe', rol: 'CAJERO', activo: true },
    { id: 4, nombre: 'Pedro Ríos', email: 'cocina2@restaurante.pe', rol: 'COCINERO', activo: false }
  ];
  let fixture: ComponentFixture<Usuarios>;
  let usuarioService: jasmine.SpyObj<UsuarioService>;
  let dialog: jasmine.SpyObj<MatDialog>;

  async function crear(usuarios: UsuarioResponse[] = lista): Promise<void> {
    usuarioService = jasmine.createSpyObj<UsuarioService>('UsuarioService', ['listar', 'actualizar']);
    usuarioService.listar.and.returnValue(of(usuarios));
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    await TestBed.configureTestingModule({
      imports: [Usuarios],
      providers: [
        { provide: UsuarioService, useValue: usuarioService },
        { provide: MatDialog, useValue: dialog }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Usuarios);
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

  function texto(fila: HTMLElement, selector: string): string {
    return fila.querySelector(selector)!.textContent!.trim();
  }

  function responderDialogo(resultado: boolean): void {
    dialog.open.and.returnValue({ afterClosed: () => of(resultado) } as ReturnType<MatDialog['open']>);
  }

  it('debe listar los usuarios con nombre, correo, rol y estado', async () => {
    await crear();

    expect(filas().length).toBe(4);
    expect(texto(filas()[0], '.nombre')).toBe('Ana Torres');
    expect(texto(filas()[0], '.email')).toBe('admin@restaurante.pe');
    expect(texto(filas()[0], '.rol')).toBe('Administrador');
    expect(texto(filas()[0], '.estado')).toBe('Activo');
  });

  it('debe mostrar el rol con su etiqueta y el estado inactivo', async () => {
    await crear();

    expect(filas().map((fila) => texto(fila, '.rol'))).toEqual([
      'Administrador',
      'Cocinero',
      'Cajero',
      'Cocinero'
    ]);
    expect(texto(filas()[3], '.estado')).toBe('Inactivo');
  });

  it('debe mostrar Desactivar en los activos y Activar en los inactivos', async () => {
    await crear();

    const textos = filas().map((fila) => texto(fila, '.estado-accion'));

    expect(textos).toEqual(['Desactivar', 'Desactivar', 'Desactivar', 'Activar']);
  });

  it('debe avisar cuando no hay usuarios', async () => {
    await crear([]);

    expect(elemento().querySelector('.vacio')?.textContent).toContain('No hay usuarios registrados.');
  });

  it('debe abrir el diálogo vacío con Nuevo usuario y recargar al guardar', async () => {
    await crear();
    responderDialogo(true);

    elemento().querySelector<HTMLButtonElement>('.nuevo')!.click();

    expect(dialog.open.calls.mostRecent().args[1]?.data).toBeNull();
    expect(usuarioService.listar).toHaveBeenCalledTimes(2);
  });

  it('debe abrir el diálogo con el usuario elegido al editar', async () => {
    await crear();
    responderDialogo(false);

    filas()[1].querySelector<HTMLButtonElement>('.editar')!.click();

    expect(dialog.open.calls.mostRecent().args[1]?.data).toEqual(lista[1]);
    expect(usuarioService.listar).toHaveBeenCalledTimes(1);
  });

  it('debe desactivar con PUT sin contraseña y activo invertido, y recargar', async () => {
    await crear();
    responderDialogo(true);
    usuarioService.actualizar.and.returnValue(of(lista[1]));

    filas()[1].querySelector<HTMLButtonElement>('.estado-accion')!.click();

    expect(dialog.open.calls.mostRecent().args[1]?.data).toEqual(
      jasmine.objectContaining({ titulo: 'Desactivar usuario', mensaje: '¿Desactivar a Luis Quispe? No podrá iniciar sesión.' })
    );
    expect(usuarioService.actualizar).toHaveBeenCalledOnceWith(2, {
      nombre: 'Luis Quispe',
      email: 'cocina1@restaurante.pe',
      rol: 'COCINERO',
      activo: false
    });
    expect(usuarioService.listar).toHaveBeenCalledTimes(2);
  });

  it('debe activar a un usuario inactivo enviando activo en true', async () => {
    await crear();
    responderDialogo(true);
    usuarioService.actualizar.and.returnValue(of(lista[3]));

    filas()[3].querySelector<HTMLButtonElement>('.estado-accion')!.click();

    expect(usuarioService.actualizar.calls.mostRecent().args[1].activo).toBeTrue();
  });

  it('no debe enviar nada ni recargar cuando se cancela la confirmación', async () => {
    await crear();
    responderDialogo(false);

    filas()[1].querySelector<HTMLButtonElement>('.estado-accion')!.click();

    expect(usuarioService.actualizar).not.toHaveBeenCalled();
    expect(usuarioService.listar).toHaveBeenCalledTimes(1);
  });

  it('debe paginar de a 10 solo cuando hay más de 10 usuarios', async () => {
    const muchos = Array.from({ length: 12 }, (_, i) => ({ ...lista[0], id: 100 + i }));
    await crear(muchos);

    expect(filas().length).toBe(10);
    expect(elemento().querySelector('mat-paginator')!.hasAttribute('hidden')).toBeFalse();
  });

  it('debe ocultar el paginador con 10 usuarios o menos', async () => {
    await crear();

    expect(elemento().querySelector('mat-paginator')!.hasAttribute('hidden')).toBeTrue();
  });

  it('debe dejar de cargar cuando falla la consulta de usuarios', async () => {
    await crear();
    usuarioService.listar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    expect(usuarioService.listar).toHaveBeenCalledTimes(2);
  });

  it('no debe recargar la lista cuando falla el cambio de estado', async () => {
    await crear();
    responderDialogo(true);
    usuarioService.actualizar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));

    filas()[1].querySelector<HTMLButtonElement>('.estado-accion')!.click();

    expect(usuarioService.listar).toHaveBeenCalledTimes(1);
  });
});
