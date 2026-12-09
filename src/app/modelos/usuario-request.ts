import { Rol } from './rol';

export interface UsuarioRequest {
  nombre: string;
  email: string;
  password?: string;
  rol: Rol;
  activo: boolean;
}
