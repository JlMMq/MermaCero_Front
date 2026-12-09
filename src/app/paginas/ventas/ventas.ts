import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, effect, inject, OnInit, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { PROVEEDORES_FECHA } from '../../compartido/utilidades/adaptador-fecha';
import { formatearFechaIso, hoy } from '../../compartido/utilidades/fechas';
import { fechaNoFutura } from '../../compartido/utilidades/validadores';
import { VentaResponse } from '../../modelos/venta-response';
import { VentaService } from '../../servicios/venta';
import { puedeAnular } from './anulacion';
import { DialogoAnulacion } from './dialogo-anulacion/dialogo-anulacion';
import { formatearNumeroVenta } from './numero-venta';

const FILAS_POR_PAGINA = 10;

@Component({
  selector: 'app-ventas',
  imports: [
    CurrencyPipe,
    DatePipe,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  providers: [...PROVEEDORES_FECHA],
  templateUrl: './ventas.html',
  styleUrl: './ventas.scss'
})
export class Ventas implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly ventaService = inject(VentaService);
  private readonly dialog = inject(MatDialog);

  private readonly paginador = viewChild(MatPaginator);

  protected readonly columnas = ['numero', 'hora', 'cajero', 'total', 'estado', 'acciones'];
  protected readonly filasPorPagina = FILAS_POR_PAGINA;
  protected readonly hoy = hoy();
  protected readonly formatearNumeroVenta = formatearNumeroVenta;
  protected readonly puedeAnular = puedeAnular;

  protected readonly controlFecha = this.fb.control<Date | null>(hoy(), [
    Validators.required,
    fechaNoFutura
  ]);

  protected readonly ventas = signal<VentaResponse[]>([]);
  protected readonly fechaConsultada = signal<Date>(hoy());
  protected readonly cargando = signal(false);
  protected readonly paginadorVisible = computed(() => this.ventas().length > FILAS_POR_PAGINA);
  protected readonly dataSource = new MatTableDataSource<VentaResponse>([]);

  constructor() {
    effect(() => {
      this.dataSource.data = this.ventas();
    });
    effect(() => {
      this.dataSource.paginator = this.paginador() ?? null;
    });
  }

  ngOnInit(): void {
    this.cargar();
  }

  protected consultar(): void {
    const fecha = this.controlFecha.value;
    if (this.controlFecha.invalid || fecha === null) {
      this.controlFecha.markAsTouched();
      return;
    }
    this.fechaConsultada.set(fecha);
    this.cargar();
  }

  protected anular(venta: VentaResponse): void {
    this.dialog
      .open<DialogoAnulacion, VentaResponse, boolean>(DialogoAnulacion, {
        width: '520px',
        data: venta
      })
      .afterClosed()
      .subscribe((anulada) => {
        if (anulada) {
          this.cargar();
        }
      });
  }

  private cargar(): void {
    this.cargando.set(true);
    this.ventaService.listarPorFecha(formatearFechaIso(this.fechaConsultada())).subscribe({
      next: (ventas) => {
        this.ventas.set(ventas);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }
}
