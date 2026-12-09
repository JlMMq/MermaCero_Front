import { Rol } from './rol';

export interface AuthResponse {
  token: string;
  tipo: string;
  email: string;
  nombre: string;
  rol: Rol;
}
