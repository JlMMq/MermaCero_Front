import { Location } from '@angular/common';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Route } from '@angular/router';

import { AuthService } from './core/autenticacion/auth';
import { OPCIONES_MENU } from './compartido/layout/opciones-menu';
import { Rol } from './modelos/rol';
import { UsuarioSesion } from './modelos/usuario-sesion';
import { routes } from './app.routes';

describe('rutas', () => {
  const usuario = signal<UsuarioSesion | null>(null);
  const rutasIniciales: Record<Rol, string> = {
    ADMINISTRADOR: '/inicio',
    CAJERO: '/caja',
    COCINERO: '/mermas'
  };

  beforeEach(() => {
    usuario.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        {
          provide: AuthService,
          useValue: {
            usuarioActual: usuario,
            autenticado: () => usuario() !== null,
            rutaInicial: (rol: Rol) => rutasIniciales[rol]
          }
        }
      ]
    });
  });

  async function navegarComo(rol: Rol | null, ruta: string): Promise<string> {
    usuario.set(rol ? { email: 'usuario@restaurante.pe', nombre: 'Usuario', rol } : null);
    await TestBed.inject(Router).navigateByUrl(ruta);
    return TestBed.inject(Location).path();
  }

  function rutasHijas(): Route[] {
    return routes.find((ruta) => ruta.path === '')!.children!;
  }

  it('debe declarar para cada opción del menú los mismos roles que su ruta', () => {
    for (const opcion of OPCIONES_MENU) {
      const ruta = rutasHijas().find((hija) => `/${hija.path}` === opcion.ruta);

      expect(ruta).withContext(opcion.ruta).toBeDefined();
      expect(ruta!.data!['roles']).withContext(opcion.ruta).toEqual(opcion.roles);
    }
  });

  it('debe proteger todas las rutas hijas con rolGuard', () => {
    for (const ruta of rutasHijas()) {
      expect(ruta.canActivate?.length).withContext(ruta.path ?? '').toBe(1);
      expect(ruta.data?.['roles']?.length).withContext(ruta.path ?? '').toBeGreaterThan(0);
    }
  });

  it('debe redirigir a /login cuando no hay sesión', async () => {
    expect(await navegarComo(null, '/inicio')).toBe('/login');
  });

  it('debe permitir al ADMINISTRADOR entrar a /usuarios', async () => {
    expect(await navegarComo('ADMINISTRADOR', '/usuarios')).toBe('/usuarios');
  });

  it('debe permitir al CAJERO entrar a /caja y /ventas', async () => {
    expect(await navegarComo('CAJERO', '/caja')).toBe('/caja');
    expect(await navegarComo('CAJERO', '/ventas')).toBe('/ventas');
  });

  it('debe llevar al CAJERO a /caja cuando intenta entrar a /insumos', async () => {
    expect(await navegarComo('CAJERO', '/insumos')).toBe('/caja');
  });

  it('debe permitir al COCINERO entrar a /mermas', async () => {
    expect(await navegarComo('COCINERO', '/mermas')).toBe('/mermas');
  });

  it('debe llevar al COCINERO a /mermas cuando intenta entrar a /caja', async () => {
    expect(await navegarComo('COCINERO', '/caja')).toBe('/mermas');
  });

  it('debe llevar a /login cuando la ruta no existe', async () => {
    expect(await navegarComo('ADMINISTRADOR', '/no-existe')).toBe('/login');
  });

  it('debe poder cargar el componente de cada ruta hija', async () => {
    for (const ruta of rutasHijas().filter((hija) => hija.loadComponent)) {
      const componente = await (ruta.loadComponent as () => Promise<unknown>)();

      expect(componente).toBeTruthy();
    }
  });
});
