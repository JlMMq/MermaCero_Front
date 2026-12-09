import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { AuthService } from '../../core/autenticacion/auth';
import { Rol } from '../../modelos/rol';
import { UsuarioSesion } from '../../modelos/usuario-sesion';
import { Layout } from './layout';

describe('Layout', () => {
  let fixture: ComponentFixture<Layout>;
  let authService: { usuarioActual: ReturnType<typeof signal<UsuarioSesion | null>>; cerrarSesion: jasmine.Spy };

  async function crear(rol: Rol, nombre = 'Usuario de prueba'): Promise<void> {
    authService = {
      usuarioActual: signal<UsuarioSesion | null>({ email: 'usuario@restaurante.pe', nombre, rol }),
      cerrarSesion: jasmine.createSpy('cerrarSesion')
    };
    await TestBed.configureTestingModule({
      imports: [Layout],
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }]
    }).compileComponents();
    fixture = TestBed.createComponent(Layout);
    fixture.detectChanges();
  }

  function etiquetasDelMenu(): string[] {
    const enlaces = (fixture.nativeElement as HTMLElement).querySelectorAll('nav a');
    return Array.from(enlaces).map((enlace) => enlace.textContent?.trim() ?? '');
  }

  it('debe mostrar todas las opciones al ADMINISTRADOR', async () => {
    await crear('ADMINISTRADOR');

    expect(etiquetasDelMenu()).toEqual([
      'Inicio',
      'Insumos',
      'Compras',
      'Carta y recetas',
      'Caja',
      'Ventas',
      'Mermas',
      'Reportes',
      'Usuarios'
    ]);
  });

  it('debe mostrar solo Caja y Ventas al CAJERO', async () => {
    await crear('CAJERO');

    expect(etiquetasDelMenu()).toEqual(['Caja', 'Ventas']);
  });

  it('debe mostrar solo Mermas al COCINERO', async () => {
    await crear('COCINERO');

    expect(etiquetasDelMenu()).toEqual(['Mermas']);
  });

  it('debe mostrar el nombre y el rol del usuario al pie del menú', async () => {
    await crear('CAJERO', 'Rosa Quispe');

    const pie = (fixture.nativeElement as HTMLElement).querySelector('.usuario')!;
    expect(pie.textContent).toContain('Rosa Quispe');
    expect(pie.textContent).toContain('Cajero');
  });

  it('debe cerrar la sesión y redirigir a /login', async () => {
    await crear('ADMINISTRADOR');
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.cerrar-sesion')!.click();

    expect(authService.cerrarSesion).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });
});
