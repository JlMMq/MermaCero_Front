import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { forkJoin } from 'rxjs';

import { estaVencido, formatearNumeroLote } from '../../compartido/utilidades/lotes';
import { InsumoResponse } from '../../modelos/insumo-response';
import { LoteResponse } from '../../modelos/lote-response';
import { ETIQUETAS_UNIDAD, UnidadMedida } from '../../modelos/unidad-medida';
import { InsumoService } from '../../servicios/insumo';
import { LoteService } from '../../servicios/lote';

const DIAS_POR_VENCER = 7;

@Component({
  selector: 'app-inicio',
  imports: [DatePipe, DecimalPipe, MatTableModule],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss'
})
export class Inicio implements OnInit {
  private readonly insumoService = inject(InsumoService);
  private readonly loteService = inject(LoteService);

  protected readonly diasPorVencer = DIAS_POR_VENCER;
  protected readonly columnasAlertas = ['insumo', 'stock', 'minimo', 'unidad'];
  protected readonly columnasLotes = ['lote', 'insumo', 'cantidad', 'vence'];
  protected readonly estaVencido = estaVencido;
  protected readonly formatearNumeroLote = formatearNumeroLote;

  protected readonly alertas = signal<InsumoResponse[]>([]);
  protected readonly lotes = signal<LoteResponse[]>([]);
  protected readonly cargando = signal(true);

  ngOnInit(): void {
    forkJoin({
      alertas: this.insumoService.alertasStock(),
      lotes: this.loteService.porVencer(DIAS_POR_VENCER)
    }).subscribe({
      next: ({ alertas, lotes }) => {
        this.alertas.set(alertas);
        this.lotes.set(lotes);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  protected etiquetaUnidad(unidad: UnidadMedida): string {
    return ETIQUETAS_UNIDAD[unidad];
  }
}
