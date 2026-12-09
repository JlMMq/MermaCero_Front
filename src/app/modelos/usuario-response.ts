import { Rol } from './rol';

export interface UsuarioResponse {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  activo: boolean;
}
