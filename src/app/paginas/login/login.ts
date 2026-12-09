import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';

import { AuthService } from '../../core/autenticacion/auth';
import { ErrorResponse } from '../../modelos/error-response';

const MENSAJE_CREDENCIALES = 'Credenciales incorrectas';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly formularioLogin = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });
  protected readonly cargando = signal(false);
  protected readonly mensajeError = signal<string | null>(null);

  constructor() {
    const usuario = this.authService.usuarioActual();
    if (usuario) {
      this.router.navigateByUrl(this.authService.rutaInicial(usuario.rol));
    }
  }

  protected ingresar(): void {
    if (this.formularioLogin.invalid) {
      this.formularioLogin.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.mensajeError.set(null);

    this.authService.iniciarSesion(this.formularioLogin.getRawValue()).subscribe({
      next: (respuesta) => this.router.navigateByUrl(this.authService.rutaInicial(respuesta.rol)),
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        this.mensajeError.set(this.obtenerMensajeError(error));
      }
    });
  }

  private obtenerMensajeError(error: HttpErrorResponse): string | null {
    if (error.status === 0) {
      return null;
    }
    if (error.status === 401) {
      return MENSAJE_CREDENCIALES;
    }
    const cuerpo = error.error as Partial<ErrorResponse> | null;
    return cuerpo?.mensaje ?? MENSAJE_CREDENCIALES;
  }
}
