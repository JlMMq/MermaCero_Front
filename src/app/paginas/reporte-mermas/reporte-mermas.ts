import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';

import { PROVEEDORES_FECHA } from '../../compartido/utilidades/adaptador-fecha';
import { formatearFechaIso, hoy, inicioDelMes } from '../../compartido/utilidades/fechas';
import { fechaNoFutura, rangoFechasValido } from '../../compartido/utilidades/validadores';
import { ETIQUETAS_MOTIVO, MotivoMerma } from '../../modelos/motivo-merma';
import { ReporteMermasResponse } from '../../modelos/reporte-mermas-response';
import { ETIQUETAS_UNIDAD, UnidadMedida } from '../../modelos/unidad-medida';
import { ReporteService } from '../../servicios/reporte';

@Component({
  selector: 'app-reporte-mermas',
  imports: [
    CurrencyPipe,
    DecimalPipe,
    ReactiveFormsModule,
    MatTableModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    BaseChartDirective
  ],
  providers: [...PROVEEDORES_FECHA, provideCharts(withDefaultRegisterables())],
  templateUrl: './reporte-mermas.html',
  styleUrl: './reporte-mermas.scss'
})
export class ReporteMermas implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly reporteService = inject(ReporteService);

  protected readonly hoy = hoy();
  protected readonly columnas = ['insumo', 'motivo', 'cantidad', 'costo'];

  protected readonly formularioRango = this.fb.group(
    {
      desde: this.fb.control<Date | null>(inicioDelMes(hoy()), [Validators.required, fechaNoFutura]),
      hasta: this.fb.control<Date | null>(hoy(), [Validators.required, fechaNoFutura])
    },
    { validators: rangoFechasValido('desde', 'hasta') }
  );

  protected readonly reporte = signal<ReporteMermasResponse | null>(null);
  protected readonly cargando = signal(false);
  protected readonly hayDatos = computed(() => (this.reporte()?.filas.length ?? 0) > 0);

  protected readonly datosGrafico = computed<ChartConfiguration<'bar'>['data']>(() => {
    const porMotivo = this.reporte()?.porMotivo ?? [];
    return {
      labels: porMotivo.map((item) => ETIQUETAS_MOTIVO[item.motivo]),
      datasets: [
        {
          data: porMotivo.map((item) => item.costo),
          backgroundColor: '#5f6b7a',
          borderRadius: 4
        }
      ]
    };
  });

  protected readonly opcionesGrafico: ChartConfiguration<'bar'>['options'] = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: { label: (contexto) => `S/ ${Number(contexto.parsed.x).toFixed(2)}` }
      }
    },
    scales: {
      x: { beginAtZero: true, title: { display: false } }
    }
  };

  protected readonly descripcionGrafico = computed(() => {
    const porMotivo = this.reporte()?.porMotivo ?? [];
    return (
      'Costo de merma por motivo: ' +
      porMotivo.map((item) => `${ETIQUETAS_MOTIVO[item.motivo]} S/ ${item.costo.toFixed(2)}`).join(', ')
    );
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected consultar(): void {
    if (this.formularioRango.invalid) {
      this.formularioRango.markAllAsTouched();
      return;
    }
    this.cargar();
  }

  protected etiquetaMotivo(motivo: MotivoMerma): string {
    return ETIQUETAS_MOTIVO[motivo];
  }

  protected etiquetaUnidad(unidad: UnidadMedida): string {
    return ETIQUETAS_UNIDAD[unidad];
  }

  private cargar(): void {
    const { desde, hasta } = this.formularioRango.getRawValue();
    if (desde === null || hasta === null) {
      return;
    }
    this.cargando.set(true);
    this.reporteService.mermas(formatearFechaIso(desde), formatearFechaIso(hasta)).subscribe({
      next: (reporte) => {
        this.reporte.set(reporte);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }
}
