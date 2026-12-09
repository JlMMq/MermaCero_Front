import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { noEnBlanco } from '../../../compartido/utilidades/validadores';
import { InsumoRequest } from '../../../modelos/insumo-request';
import { InsumoResponse } from '../../../modelos/insumo-response';
import { ETIQUETAS_UNIDAD, UNIDADES_MEDIDA, UnidadMedida } from '../../../modelos/unidad-medida';
import { InsumoService } from '../../../servicios/insumo';

@Component({
  selector: 'app-dialogo-insumo',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './dialogo-insumo.html',
  styleUrl: './dialogo-insumo.scss'
})
export class DialogoInsumo {
  private readonly fb = inject(FormBuilder);
  private readonly insumoService = inject(InsumoService);
  private readonly dialogRef = inject<MatDialogRef<DialogoInsumo, boolean>>(MatDialogRef);
  private readonly insumo = inject<InsumoResponse | null>(MAT_DIALOG_DATA);

  protected readonly unidades = UNIDADES_MEDIDA;
  protected readonly etiquetasUnidad = ETIQUETAS_UNIDAD;
  protected readonly esEdicion = this.insumo !== null;
  protected readonly cargando = signal(false);

  protected readonly formularioInsumo = this.fb.group({
    nombre: this.fb.nonNullable.control(this.insumo?.nombre ?? '', [
      Validators.required,
      noEnBlanco,
      Validators.maxLength(100)
    ]),
    categoria: this.fb.nonNullable.control(this.insumo?.categoria ?? '', [
      Validators.required,
      noEnBlanco,
      Validators.maxLength(50)
    ]),
    unidadMedida: this.fb.control<UnidadMedida | null>(this.insumo?.unidadMedida ?? null, [
      Validators.required
    ]),
    stockMinimo: this.fb.control<number | null>(this.insumo?.stockMinimo ?? null, [
      Validators.required,
      Validators.min(0)
    ])
  });

  protected guardar(): void {
    if (this.formularioInsumo.invalid) {
      this.formularioInsumo.markAllAsTouched();
      return;
    }

    const valores = this.formularioInsumo.getRawValue();
    const solicitud: InsumoRequest = {
      nombre: valores.nombre.trim(),
      categoria: valores.categoria.trim(),
      unidadMedida: valores.unidadMedida as UnidadMedida,
      stockMinimo: valores.stockMinimo as number
    };
    const peticion = this.insumo
      ? this.insumoService.actualizar(this.insumo.id, solicitud)
      : this.insumoService.registrar(solicitud);

    this.cargando.set(true);
    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: () => this.cargando.set(false)
    });
  }
}
