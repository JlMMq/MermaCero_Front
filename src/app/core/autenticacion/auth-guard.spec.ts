import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { signal } from '@angular/core';
import { UsuarioSesion } from '../../modelos/usuario-sesion';
import { AuthService } from './auth';
import { authGuard } from './auth-guard';

describe('authGuard', () => {
  const autenticado = signal(false);

  beforeEach(() => {
    autenticado.set(false);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { autenticado, usuarioActual: signal<UsuarioSesion | null>(null) } }
      ]
    });
  });

  function ejecutar(): boolean | UrlTree {
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    ) as boolean | UrlTree;
  }

  it('debe permitir el acceso cuando hay sesión', () => {
    autenticado.set(true);

    expect(ejecutar()).toBeTrue();
  });

  it('debe redirigir a /login cuando no hay sesión', () => {
    const resultado = ejecutar() as UrlTree;

    expect(resultado.toString()).toBe('/login');
  });
});
