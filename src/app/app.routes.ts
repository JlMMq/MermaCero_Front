import { Routes } from '@angular/router';

import { authGuard } from './core/autenticacion/auth-guard';
import { rolGuard } from './core/autenticacion/rol-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./paginas/login/login').then((m) => m.Login)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./compartido/layout/layout').then((m) => m.Layout),
    children: [
      {
        path: 'inicio',
        canActivate: [rolGuard],
        data: { roles: ['ADMINISTRADOR'] },
        loadComponent: () => import('./paginas/inicio/inicio').then((m) => m.Inicio)
      },
      {
        path: 'insumos',
        canActivate: [rolGuard],
        data: { roles: ['ADMINISTRADOR'] },
        loadComponent: () => import('./paginas/insumos/insumos').then((m) => m.Insumos)
      },
      {
        path: 'compras',
        canActivate: [rolGuard],
        data: { roles: ['ADMINISTRADOR'] },
        loadComponent: () => import('./paginas/compras/compras').then((m) => m.Compras)
      },
      {
        path: 'carta',
        canActivate: [rolGuard],
        data: { roles: ['ADMINISTRADOR'] },
        loadComponent: () => import('./paginas/carta/carta').then((m) => m.Carta)
      },
      {
        path: 'caja',
        canActivate: [rolGuard],
        data: { roles: ['CAJERO', 'ADMINISTRADOR'] },
        loadComponent: () => import('./paginas/caja/caja').then((m) => m.Caja)
      },
      {
        path: 'ventas',
        canActivate: [rolGuard],
        data: { roles: ['CAJERO', 'ADMINISTRADOR'] },
        loadComponent: () => import('./paginas/ventas/ventas').then((m) => m.Ventas)
      },
      {
        path: 'mermas',
        canActivate: [rolGuard],
        data: { roles: ['COCINERO', 'ADMINISTRADOR'] },
        loadComponent: () => import('./paginas/mermas/mermas').then((m) => m.Mermas)
      },
      {
        path: 'reportes/mermas',
        canActivate: [rolGuard],
        data: { roles: ['ADMINISTRADOR'] },
        loadComponent: () =>
          import('./paginas/reporte-mermas/reporte-mermas').then((m) => m.ReporteMermas)
      },
      {
        path: 'usuarios',
        canActivate: [rolGuard],
        data: { roles: ['ADMINISTRADOR'] },
        loadComponent: () => import('./paginas/usuarios/usuarios').then((m) => m.Usuarios)
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
