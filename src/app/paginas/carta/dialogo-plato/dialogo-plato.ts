import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import {
  maximoDosDecimales,
  mayorQueCero,
  noEnBlanco
} from '../../../compartido/utilidades/validadores';
import { PlatoRequest } from '../../../modelos/plato-request';
import { PlatoResponse } from '../../../modelos/plato-response';
import { PlatoService } from '../../../servicios/plato';

@Component({
  selector: 'app-dialogo-plato',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './dialogo-plato.html',
  styleUrl: './dialogo-plato.scss'
})
export class DialogoPlato {
  private readonly fb = inject(FormBuilder);
  private readonly platoService = inject(PlatoService);
  private readonly dialogRef = inject<MatDialogRef<DialogoPlato, boolean>>(MatDialogRef);
  private readonly plato = inject<PlatoResponse | null>(MAT_DIALOG_DATA);

  protected readonly esEdicion = this.plato !== null;
  protected readonly cargando = signal(false);

  protected readonly formularioPlato = this.fb.group({
    nombre: this.fb.nonNullable.control(this.plato?.nombre ?? '', [
      Validators.required,
      noEnBlanco,
      Validators.maxLength(100)
    ]),
    categoria: this.fb.nonNullable.control(this.plato?.categoria ?? '', [
      Validators.required,
      noEnBlanco,
      Validators.maxLength(50)
    ]),
    precioVenta: this.fb.control<number | null>(this.plato?.precioVenta ?? null, [
      Validators.required,
      mayorQueCero,
      maximoDosDecimales
    ])
  });

  protected guardar(): void {
    if (this.formularioPlato.invalid) {
      this.formularioPlato.markAllAsTouched();
      return;
    }

    const valores = this.formularioPlato.getRawValue();
    const solicitud: PlatoRequest = {
      nombre: valores.nombre.trim(),
      categoria: valores.categoria.trim(),
      precioVenta: valores.precioVenta as number
    };
    const peticion = this.plato
      ? this.platoService.actualizar(this.plato.id, solicitud)
      : this.platoService.registrar(solicitud);

    this.cargando.set(true);
    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: () => this.cargando.set(false)
    });
  }
}
