import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthResponse } from '../../modelos/auth-response';
import { LoginRequest } from '../../modelos/login-request';
import { Rol } from '../../modelos/rol';
import { UsuarioSesion } from '../../modelos/usuario-sesion';

const CLAVE_TOKEN = 'mermacero.token';
const CLAVE_USUARIO = 'mermacero.usuario';

const RUTAS_INICIALES: Record<Rol, string> = {
  ADMINISTRADOR: '/inicio',
  CAJERO: '/caja',
  COCINERO: '/mermas'
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;

  private readonly usuario = signal<UsuarioSesion | null>(this.leerUsuarioGuardado());

  readonly usuarioActual = this.usuario.asReadonly();
  readonly autenticado = computed(() => this.usuario() !== null);

  iniciarSesion(credenciales: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.url}/login`, credenciales)
      .pipe(tap((respuesta) => this.guardarSesion(respuesta)));
  }

  cerrarSesion(): void {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
    this.usuario.set(null);
  }

  obtenerToken(): string | null {
    return localStorage.getItem(CLAVE_TOKEN);
  }

  rutaInicial(rol: Rol): string {
    return RUTAS_INICIALES[rol];
  }

  private guardarSesion(respuesta: AuthResponse): void {
    const usuario: UsuarioSesion = {
      email: respuesta.email,
      nombre: respuesta.nombre,
      rol: respuesta.rol
    };
    localStorage.setItem(CLAVE_TOKEN, respuesta.token);
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    this.usuario.set(usuario);
  }

  private leerUsuarioGuardado(): UsuarioSesion | null {
    const guardado = localStorage.getItem(CLAVE_USUARIO);
    if (!guardado || !localStorage.getItem(CLAVE_TOKEN)) {
      return null;
    }
    try {
      return JSON.parse(guardado) as UsuarioSesion;
    } catch {
      return null;
    }
  }
}
