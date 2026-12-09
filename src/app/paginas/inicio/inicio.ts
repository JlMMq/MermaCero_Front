import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { forkJoin } from 'rxjs';

import { estaVencido, formatearNumeroLote } from '../../compartido/utilidades/lotes';
import { InsumoResponse } from '../../modelos/insumo-response';
import { LoteResponse } from '../../modelos/lote-response';
import { ETIQUETAS_UNIDAD, UnidadMedida } from '../../modelos/unidad-medida';
import { InsumoService } from '../../servicios/insumo';
import { LoteService } from '../../servicios/lote';
import { ReporteService } from '../../servicios/reporte';

const DIAS_POR_VENCER = 7;

@Component({
  selector: 'app-inicio',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, MatTableModule],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss'
})
export class Inicio implements OnInit {
  private readonly insumoService = inject(InsumoService);
  private readonly loteService = inject(LoteService);
  private readonly reporteService = inject(ReporteService);

  protected readonly diasPorVencer = DIAS_POR_VENCER;
  protected readonly columnasAlertas = ['insumo', 'stock', 'minimo', 'unidad'];
  protected readonly columnasLotes = ['lote', 'insumo', 'cantidad', 'vence'];
  protected readonly estaVencido = estaVencido;
  protected readonly formatearNumeroLote = formatearNumeroLote;

  protected readonly alertas = signal<InsumoResponse[]>([]);
  protected readonly lotes = signal<LoteResponse[]>([]);
  protected readonly mermaDelMes = signal<number | null>(null);
  protected readonly cargando = signal(true);

  ngOnInit(): void {
    forkJoin({
      alertas: this.insumoService.alertasStock(),
      lotes: this.loteService.porVencer(DIAS_POR_VENCER),
      resumen: this.reporteService.resumenMermasMesActual()
    }).subscribe({
      next: ({ alertas, lotes, resumen }) => {
        this.alertas.set(alertas);
        this.lotes.set(lotes);
        this.mermaDelMes.set(resumen.costoTotal);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  protected etiquetaUnidad(unidad: UnidadMedida): string {
    return ETIQUETAS_UNIDAD[unidad];
  }
}
