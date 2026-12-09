import { Rol } from './rol';

export interface UsuarioSesion {
  email: string;
  nombre: string;
  rol: Rol;
}
