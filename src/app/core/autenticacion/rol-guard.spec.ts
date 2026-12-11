import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { UsuarioSesion } from '../../modelos/usuario-sesion';
import { AuthService } from './auth';
import { rolGuard } from './rol-guard';

describe('rolGuard', () => {
  const usuario = signal<UsuarioSesion | null>(null);
  const rutasIniciales: Record<string, string> = {
    ADMINISTRADOR: '/inicio',
    CAJERO: '/caja',
    COCINERO: '/mermas'
  };

  beforeEach(() => {
    usuario.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { usuarioActual: usuario, rutaInicial: (rol: string) => rutasIniciales[rol] }
        }
      ]
    });
  });

  function ejecutar(roles: string[]): boolean | UrlTree {
    const ruta = { data: { roles } } as unknown as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => rolGuard(ruta, {} as RouterStateSnapshot)) as
      | boolean
      | UrlTree;
  }

  it('debe permitir el acceso cuando el rol está en la ruta', () => {
    usuario.set({ email: 'caja@restaurante.pe', nombre: 'Cajero', rol: 'CAJERO' });

    expect(ejecutar(['CAJERO', 'ADMINISTRADOR'])).toBeTrue();
  });

  it('debe redirigir a la ruta inicial del rol cuando no tiene permiso', () => {
    usuario.set({ email: 'caja@restaurante.pe', nombre: 'Cajero', rol: 'CAJERO' });

    const resultado = ejecutar(['ADMINISTRADOR']) as UrlTree;

    expect(resultado.toString()).toBe('/caja');
  });

  it('debe redirigir a /login cuando no hay usuario', () => {
    const resultado = ejecutar(['ADMINISTRADOR']) as UrlTree;

    expect(resultado.toString()).toBe('/login');
  });

  it('debe denegar el acceso cuando la ruta no declara roles', () => {
    usuario.set({ email: 'cocina@restaurante.pe', nombre: 'Cocinero', rol: 'COCINERO' });

    const resultado = ejecutar([]) as UrlTree;

    expect(resultado.toString()).toBe('/mermas');
  });

  it('debe redirigir a la ruta inicial del rol cuando la ruta no declara roles', () => {
    usuario.set({ email: 'caja@restaurante.pe', nombre: 'Cajero', rol: 'CAJERO' });
    const ruta = { data: {} } as unknown as ActivatedRouteSnapshot;

    const resultado = TestBed.runInInjectionContext(() =>
      rolGuard(ruta, {} as RouterStateSnapshot)
    ) as UrlTree;

    expect(resultado.toString()).toBe('/caja');
  });
});
