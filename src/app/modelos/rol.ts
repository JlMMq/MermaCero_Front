export type Rol = 'ADMINISTRADOR' | 'CAJERO' | 'COCINERO';

export const ROLES: Rol[] = ['ADMINISTRADOR', 'COCINERO', 'CAJERO'];

export const ETIQUETAS_ROL: Record<Rol, string> = {
  ADMINISTRADOR: 'Administrador',
  COCINERO: 'Cocinero',
  CAJERO: 'Cajero'
};
