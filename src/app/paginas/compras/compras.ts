import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal, viewChild } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { PROVEEDORES_FECHA } from '../../compartido/utilidades/adaptador-fecha';
import { formatearFechaIso, hoy } from '../../compartido/utilidades/fechas';
import {
  almenosUnElemento,
  fechaNoFutura,
  fechaNoPasada,
  maximoDecimales,
  mayorQueCero
} from '../../compartido/utilidades/validadores';
import { CompraRequest } from '../../modelos/compra-request';
import { CompraResponse } from '../../modelos/compra-response';
import { InsumoResponse } from '../../modelos/insumo-response';
import { ProveedorResponse } from '../../modelos/proveedor-response';
import { ETIQUETAS_UNIDAD } from '../../modelos/unidad-medida';
import { CompraService } from '../../servicios/compra';
import { InsumoService } from '../../servicios/insumo';
import { ProveedorService } from '../../servicios/proveedor';
import { DialogoProveedor } from './dialogo-proveedor/dialogo-proveedor';
import { calcularTotalCompra } from './total-compra';

const DECIMALES_CANTIDAD = 3;
const DECIMALES_COSTO = 4;

type FilaLote = FormGroup<{
  insumoId: FormControl<number | null>;
  cantidad: FormControl<number | null>;
  costoUnitario: FormControl<number | null>;
  fechaVencimiento: FormControl<Date | null>;
}>;

@Component({
  selector: 'app-compras',
  imports: [
    CurrencyPipe,
    DatePipe,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule
  ],
  providers: [...PROVEEDORES_FECHA],
  templateUrl: './compras.html',
  styleUrl: './compras.scss'
})
export class Compras implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly proveedorService = inject(ProveedorService);
  private readonly insumoService = inject(InsumoService);
  private readonly compraService = inject(CompraService);
  private readonly dialog = inject(MatDialog);

  private readonly directivaFormulario = viewChild(FormGroupDirective);

  protected readonly hoy = hoy();
  protected readonly proveedores = signal<ProveedorResponse[]>([]);
  protected readonly insumos = signal<InsumoResponse[]>([]);
  protected readonly guardando = signal(false);
  protected readonly resumen = signal<CompraResponse | null>(null);

  protected readonly formularioCompra = this.fb.group({
    proveedorId: this.fb.control<number | null>(null, [Validators.required]),
    fecha: this.fb.control<Date | null>(hoy(), [Validators.required, fechaNoFutura]),
    lotes: this.fb.array<FilaLote>([], [almenosUnElemento])
  });

  protected get lotes() {
    return this.formularioCompra.controls.lotes;
  }

  ngOnInit(): void {
    this.cargarProveedores(null);
    this.insumoService.listar().subscribe({
      next: (insumos) => this.insumos.set(insumos),
      error: () => undefined
    });
  }

  protected agregarLote(): void {
    this.lotes.push(this.crearFila());
  }

  protected quitarLote(indice: number): void {
    this.lotes.removeAt(indice);
  }

  protected totalVistaPrevia(): number {
    return calcularTotalCompra(this.lotes.getRawValue());
  }

  protected etiquetaUnidad(fila: FilaLote): string {
    const insumoId = fila.controls.insumoId.value;
    const insumo = this.insumos().find((candidato) => candidato.id === insumoId);
    return insumo ? ETIQUETAS_UNIDAD[insumo.unidadMedida] : '';
  }

  protected puedeRegistrar(): boolean {
    return this.formularioCompra.valid && !this.guardando();
  }

  protected nuevoProveedor(): void {
    this.dialog
      .open<DialogoProveedor, undefined, ProveedorResponse>(DialogoProveedor, { width: '520px' })
      .afterClosed()
      .subscribe((proveedor) => {
        if (proveedor) {
          this.cargarProveedores(proveedor.id);
        }
      });
  }

  protected registrar(): void {
    if (!this.puedeRegistrar()) {
      this.formularioCompra.markAllAsTouched();
      return;
    }

    const valores = this.formularioCompra.getRawValue();
    const solicitud: CompraRequest = {
      proveedorId: valores.proveedorId as number,
      fecha: formatearFechaIso(valores.fecha as Date),
      lotes: valores.lotes.map((lote) => ({
        insumoId: lote.insumoId as number,
        cantidad: lote.cantidad as number,
        costoUnitario: lote.costoUnitario as number,
        fechaVencimiento: formatearFechaIso(lote.fechaVencimiento as Date)
      }))
    };

    this.guardando.set(true);
    this.compraService.registrar(solicitud).subscribe({
      next: (respuesta) => {
        this.resumen.set(respuesta);
        this.limpiarFormulario();
        this.guardando.set(false);
      },
      error: () => this.guardando.set(false)
    });
  }

  protected cerrarResumen(): void {
    this.resumen.set(null);
  }

  private limpiarFormulario(): void {
    this.lotes.clear();
    const valoresIniciales = { proveedorId: null, fecha: hoy() };
    const directiva = this.directivaFormulario();
    if (directiva) {
      directiva.resetForm(valoresIniciales);
    } else {
      this.formularioCompra.reset(valoresIniciales);
    }
  }

  private cargarProveedores(seleccionarId: number | null): void {
    this.proveedorService.listar().subscribe({
      next: (proveedores) => {
        this.proveedores.set(proveedores);
        if (seleccionarId !== null) {
          this.formularioCompra.controls.proveedorId.setValue(seleccionarId);
        }
      },
      error: () => undefined
    });
  }

  private crearFila(): FilaLote {
    return this.fb.group({
      insumoId: this.fb.control<number | null>(null, [Validators.required]),
      cantidad: this.fb.control<number | null>(null, [
        Validators.required,
        mayorQueCero,
        maximoDecimales(DECIMALES_CANTIDAD)
      ]),
      costoUnitario: this.fb.control<number | null>(null, [
        Validators.required,
        mayorQueCero,
        maximoDecimales(DECIMALES_COSTO)
      ]),
      fechaVencimiento: this.fb.control<Date | null>(null, [Validators.required, fechaNoPasada])
    });
  }
}
