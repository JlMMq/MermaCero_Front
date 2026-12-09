import { OpcionMenu } from '../../modelos/opcion-menu';

export const OPCIONES_MENU: OpcionMenu[] = [
  { etiqueta: 'Inicio', ruta: '/inicio', roles: ['ADMINISTRADOR'] },
  { etiqueta: 'Insumos', ruta: '/insumos', roles: ['ADMINISTRADOR'] },
  { etiqueta: 'Compras', ruta: '/compras', roles: ['ADMINISTRADOR'] },
  { etiqueta: 'Carta y recetas', ruta: '/carta', roles: ['ADMINISTRADOR'] },
  { etiqueta: 'Caja', ruta: '/caja', roles: ['CAJERO', 'ADMINISTRADOR'] },
  { etiqueta: 'Ventas', ruta: '/ventas', roles: ['CAJERO', 'ADMINISTRADOR'] },
  { etiqueta: 'Mermas', ruta: '/mermas', roles: ['COCINERO', 'ADMINISTRADOR'] },
  { etiqueta: 'Reportes', ruta: '/reportes/mermas', roles: ['ADMINISTRADOR'] },
  { etiqueta: 'Usuarios', ruta: '/usuarios', roles: ['ADMINISTRADOR'] }
];
