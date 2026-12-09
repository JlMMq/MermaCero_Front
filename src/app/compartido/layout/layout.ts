import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

import { AuthService } from '../../core/autenticacion/auth';
import { OPCIONES_MENU } from './opciones-menu';

const ANCHO_MAXIMO_MOVIL = '(max-width: 768px)';

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.scss'
})
export class Layout {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly breakpointObserver = inject(BreakpointObserver);

  protected readonly esMovil = toSignal(
    this.breakpointObserver.observe(ANCHO_MAXIMO_MOVIL).pipe(map((estado) => estado.matches)),
    { initialValue: false }
  );
  protected readonly usuario = this.authService.usuarioActual;
  protected readonly opcionesVisibles = computed(() => {
    const usuario = this.usuario();
    return usuario ? OPCIONES_MENU.filter((opcion) => opcion.roles.includes(usuario.rol)) : [];
  });
  protected readonly rolLegible = computed(() => {
    const rol = this.usuario()?.rol ?? '';
    return rol.charAt(0) + rol.slice(1).toLowerCase();
  });

  protected cerrarMenuEnMovil(menu: MatSidenav): void {
    if (this.esMovil()) {
      menu.close();
    }
  }

  protected cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigateByUrl('/login');
  }
}
