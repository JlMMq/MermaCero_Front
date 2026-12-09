import { Routes } from '@angular/router';

import { authGuard } from './core/autenticacion/auth-guard';
import { rolGuard } from './core/autenticacion/rol-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./paginas/login/login').then((m) => m.Login)
  },
  {
    path: 'inicio',
    canActivate: [authGuard, rolGuard],
    data: { roles: ['ADMINISTRADOR'] },
    loadComponent: () => import('./paginas/inicio/inicio').then((m) => m.Inicio)
  },
  {
    path: 'caja',
    canActivate: [authGuard, rolGuard],
    data: { roles: ['CAJERO', 'ADMINISTRADOR'] },
    loadComponent: () => import('./paginas/caja/caja').then((m) => m.Caja)
  },
  {
    path: 'mermas',
    canActivate: [authGuard, rolGuard],
    data: { roles: ['COCINERO', 'ADMINISTRADOR'] },
    loadComponent: () => import('./paginas/mermas/mermas').then((m) => m.Mermas)
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' }
];
