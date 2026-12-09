import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { noEnBlanco } from '../../../compartido/utilidades/validadores';
import { VentaResponse } from '../../../modelos/venta-response';
import { VentaService } from '../../../servicios/venta';
import { formatearNumeroVenta } from '../numero-venta';

const LONGITUD_MAXIMA_MOTIVO = 200;

@Component({
  selector: 'app-dialogo-anulacion',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './dialogo-anulacion.html',
  styleUrl: './dialogo-anulacion.scss'
})
export class DialogoAnulacion {
  private readonly fb = inject(FormBuilder);
  private readonly ventaService = inject(VentaService);
  private readonly dialogRef = inject<MatDialogRef<DialogoAnulacion, boolean>>(MatDialogRef);
  private readonly venta = inject<VentaResponse>(MAT_DIALOG_DATA);

  protected readonly numeroVenta = formatearNumeroVenta(this.venta.id);
  protected readonly longitudMaxima = LONGITUD_MAXIMA_MOTIVO;
  protected readonly cargando = signal(false);

  protected readonly formularioAnulacion = this.fb.nonNullable.group({
    motivo: ['', [Validators.required, noEnBlanco, Validators.maxLength(LONGITUD_MAXIMA_MOTIVO)]]
  });

  protected anular(): void {
    if (this.formularioAnulacion.invalid) {
      this.formularioAnulacion.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.ventaService
      .anular(this.venta.id, this.formularioAnulacion.getRawValue().motivo.trim())
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: () => this.cargando.set(false)
      });
  }
}
