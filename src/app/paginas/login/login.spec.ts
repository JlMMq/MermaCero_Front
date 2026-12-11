import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../core/autenticacion/auth';
import { AuthResponse } from '../../modelos/auth-response';
import { Rol } from '../../modelos/rol';
import { UsuarioSesion } from '../../modelos/usuario-sesion';
import { Login } from './login';

describe('Login', () => {
  const rutasIniciales: Record<Rol, string> = {
    ADMINISTRADOR: '/inicio',
    CAJERO: '/caja',
    COCINERO: '/mermas'
  };
  let fixture: ComponentFixture<Login>;
  let authService: {
    iniciarSesion: jasmine.Spy;
    rutaInicial: (rol: Rol) => string;
    usuarioActual: ReturnType<typeof signal<UsuarioSesion | null>>;
  };
  let router: jasmine.SpyObj<Router>;

  function respuestaConRol(rol: Rol): AuthResponse {
    return { token: 'token', tipo: 'Bearer', email: 'usuario@restaurante.pe', nombre: 'Usuario', rol };
  }

  async function crear(usuario: UsuarioSesion | null = null): Promise<void> {
    authService = {
      iniciarSesion: jasmine.createSpy('iniciarSesion'),
      rutaInicial: (rol: Rol) => rutasIniciales[rol],
      usuarioActual: signal(usuario)
    };
    router = jasmine.createSpyObj<Router>('Router', ['navigateByUrl']);
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
  }

  function llenarYEnviar(email: string, password: string): void {
    const elemento = fixture.nativeElement as HTMLElement;
    const entradaCorreo = elemento.querySelector<HTMLInputElement>('input[type="email"]')!;
    const entradaClave = elemento.querySelector<HTMLInputElement>('input[type="password"]')!;
    entradaCorreo.value = email;
    entradaCorreo.dispatchEvent(new Event('input'));
    entradaClave.value = password;
    entradaClave.dispatchEvent(new Event('input'));
    elemento.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  it('no debe llamar al servicio cuando el formulario es inválido', async () => {
    await crear();

    llenarYEnviar('', '');

    expect(authService.iniciarSesion).not.toHaveBeenCalled();
  });

  it('debe enviar las credenciales ingresadas', async () => {
    await crear();
    authService.iniciarSesion.and.returnValue(of(respuestaConRol('ADMINISTRADOR')));

    llenarYEnviar('admin@restaurante.pe', 'secreto');

    expect(authService.iniciarSesion).toHaveBeenCalledWith({
      email: 'admin@restaurante.pe',
      password: 'secreto'
    });
  });

  it('debe redirigir a /inicio cuando el rol es ADMINISTRADOR', async () => {
    await crear();
    authService.iniciarSesion.and.returnValue(of(respuestaConRol('ADMINISTRADOR')));

    llenarYEnviar('admin@restaurante.pe', 'secreto');

    expect(router.navigateByUrl).toHaveBeenCalledWith('/inicio');
  });

  it('debe redirigir a /caja cuando el rol es CAJERO', async () => {
    await crear();
    authService.iniciarSesion.and.returnValue(of(respuestaConRol('CAJERO')));

    llenarYEnviar('caja@restaurante.pe', 'secreto');

    expect(router.navigateByUrl).toHaveBeenCalledWith('/caja');
  });

  it('debe redirigir a /mermas cuando el rol es COCINERO', async () => {
    await crear();
    authService.iniciarSesion.and.returnValue(of(respuestaConRol('COCINERO')));

    llenarYEnviar('cocina@restaurante.pe', 'secreto');

    expect(router.navigateByUrl).toHaveBeenCalledWith('/mermas');
  });

  it('debe mostrar "Credenciales incorrectas" cuando el backend responde 401', async () => {
    await crear();
    authService.iniciarSesion.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 401, error: { mensaje: 'Bad credentials' } }))
    );

    llenarYEnviar('admin@restaurante.pe', 'mala');

    const alerta = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alerta?.textContent?.trim()).toBe('Credenciales incorrectas');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('no debe mostrar mensaje en pantalla cuando no hay conexión', async () => {
    await crear();
    authService.iniciarSesion.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 0 }))
    );

    llenarYEnviar('admin@restaurante.pe', 'secreto');

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')).toBeNull();
  });

  it('debe redirigir a la ruta inicial cuando ya hay una sesión activa', async () => {
    await crear({ email: 'caja@restaurante.pe', nombre: 'Cajero', rol: 'CAJERO' });

    expect(router.navigateByUrl).toHaveBeenCalledWith('/caja');
  });

  it('debe mostrar "Credenciales incorrectas" cuando otro error no trae mensaje', async () => {
    await crear();
    authService.iniciarSesion.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 500, error: null }))
    );

    llenarYEnviar('admin@restaurante.pe', 'clave');

    const alerta = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alerta?.textContent?.trim()).toBe('Credenciales incorrectas');
  });
});
