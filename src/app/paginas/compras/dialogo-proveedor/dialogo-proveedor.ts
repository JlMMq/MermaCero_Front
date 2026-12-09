import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { noEnBlanco } from '../../../compartido/utilidades/validadores';
import { ProveedorRequest } from '../../../modelos/proveedor-request';
import { ProveedorResponse } from '../../../modelos/proveedor-response';
import { ProveedorService } from '../../../servicios/proveedor';

const PATRON_RUC = /^\d{11}$/;
const PATRON_TELEFONO = /^\+?[0-9\s-]{6,20}$/;

@Component({
  selector: 'app-dialogo-proveedor',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './dialogo-proveedor.html',
  styleUrl: './dialogo-proveedor.scss'
})
export class DialogoProveedor {
  private readonly fb = inject(FormBuilder);
  private readonly proveedorService = inject(ProveedorService);
  private readonly dialogRef = inject<MatDialogRef<DialogoProveedor, ProveedorResponse>>(MatDialogRef);

  protected readonly cargando = signal(false);

  protected readonly formularioProveedor = this.fb.nonNullable.group({
    ruc: ['', [Validators.required, Validators.pattern(PATRON_RUC)]],
    razonSocial: ['', [Validators.required, noEnBlanco, Validators.maxLength(150)]],
    telefono: ['', [Validators.maxLength(20), Validators.pattern(PATRON_TELEFONO)]],
    email: ['', [Validators.maxLength(120), Validators.email]]
  });

  protected guardar(): void {
    if (this.formularioProveedor.invalid) {
      this.formularioProveedor.markAllAsTouched();
      return;
    }

    const valores = this.formularioProveedor.getRawValue();
    const solicitud: ProveedorRequest = {
      ruc: valores.ruc,
      razonSocial: valores.razonSocial.trim(),
      telefono: valores.telefono.trim() || null,
      email: valores.email.trim() || null
    };

    this.cargando.set(true);
    this.proveedorService.registrar(solicitud).subscribe({
      next: (proveedor) => this.dialogRef.close(proveedor),
      error: () => this.cargando.set(false)
    });
  }
}
