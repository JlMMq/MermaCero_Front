import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { noEnBlanco } from '../../../compartido/utilidades/validadores';
import { ETIQUETAS_ROL, Rol, ROLES } from '../../../modelos/rol';
import { UsuarioRequest } from '../../../modelos/usuario-request';
import { UsuarioResponse } from '../../../modelos/usuario-response';
import { UsuarioService } from '../../../servicios/usuario';

const LONGITUD_MINIMA_PASSWORD = 8;
const LONGITUD_MAXIMA_PASSWORD = 72;

@Component({
  selector: 'app-dialogo-usuario',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './dialogo-usuario.html',
  styleUrl: './dialogo-usuario.scss'
})
export class DialogoUsuario {
  private readonly fb = inject(FormBuilder);
  private readonly usuarioService = inject(UsuarioService);
  private readonly dialogRef = inject<MatDialogRef<DialogoUsuario, boolean>>(MatDialogRef);
  private readonly usuario = inject<UsuarioResponse | null>(MAT_DIALOG_DATA);

  protected readonly roles = ROLES;
  protected readonly etiquetasRol = ETIQUETAS_ROL;
  protected readonly esEdicion = this.usuario !== null;
  protected readonly longitudMinimaPassword = LONGITUD_MINIMA_PASSWORD;
  protected readonly longitudMaximaPassword = LONGITUD_MAXIMA_PASSWORD;
  protected readonly cargando = signal(false);

  protected readonly formularioUsuario = this.fb.group({
    nombre: this.fb.nonNullable.control(this.usuario?.nombre ?? '', [
      Validators.required,
      noEnBlanco,
      Validators.maxLength(100)
    ]),
    email: this.fb.nonNullable.control(this.usuario?.email ?? '', [
      Validators.required,
      Validators.email,
      Validators.maxLength(120)
    ]),
    rol: this.fb.control<Rol | null>(this.usuario?.rol ?? null, [Validators.required]),
    password: this.fb.nonNullable.control('', [
      ...(this.usuario === null ? [Validators.required] : []),
      Validators.minLength(LONGITUD_MINIMA_PASSWORD),
      Validators.maxLength(LONGITUD_MAXIMA_PASSWORD)
    ])
  });

  protected guardar(): void {
    if (this.formularioUsuario.invalid) {
      this.formularioUsuario.markAllAsTouched();
      return;
    }

    const valores = this.formularioUsuario.getRawValue();
    const solicitud: UsuarioRequest = {
      nombre: valores.nombre.trim(),
      email: valores.email.trim(),
      rol: valores.rol as Rol,
      activo: this.usuario?.activo ?? true,
      ...(valores.password === '' ? {} : { password: valores.password })
    };

    this.cargando.set(true);
    const peticion =
      this.usuario === null
        ? this.usuarioService.registrar(solicitud)
        : this.usuarioService.actualizar(this.usuario.id, solicitud);

    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: () => this.cargando.set(false)
    });
  }
}
