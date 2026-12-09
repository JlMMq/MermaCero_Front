import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, OnInit, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import {
  DatosConfirmacion,
  DialogoConfirmacion
} from '../../compartido/dialogo-confirmacion/dialogo-confirmacion';
import { InsumoResponse } from '../../modelos/insumo-response';
import { ETIQUETAS_UNIDAD, UnidadMedida } from '../../modelos/unidad-medida';
import { InsumoService } from '../../servicios/insumo';
import { DialogoInsumo } from './dialogo-insumo/dialogo-insumo';
import { filtrarPorNombre } from '../../compartido/utilidades/filtro';
import { tieneStockBajo } from './stock-bajo';

const FILAS_POR_PAGINA = 10;

@Component({
  selector: 'app-insumos',
  imports: [
    DecimalPipe,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './insumos.html',
  styleUrl: './insumos.scss'
})
export class Insumos implements OnInit {
  private readonly insumoService = inject(InsumoService);
  private readonly dialog = inject(MatDialog);

  private readonly paginador = viewChild(MatPaginator);
  private readonly orden = viewChild(MatSort);

  protected readonly columnas = [
    'nombre',
    'categoria',
    'unidadMedida',
    'stockActual',
    'stockMinimo',
    'acciones'
  ];
  protected readonly filasPorPagina = FILAS_POR_PAGINA;
  protected readonly tieneStockBajo = tieneStockBajo;

  protected readonly insumos = signal<InsumoResponse[]>([]);
  protected readonly filtro = signal('');
  protected readonly cargando = signal(false);
  protected readonly insumosFiltrados = computed(() =>
    filtrarPorNombre(this.insumos(), this.filtro())
  );
  protected readonly paginadorVisible = computed(
    () => this.insumosFiltrados().length > FILAS_POR_PAGINA
  );
  protected readonly dataSource = new MatTableDataSource<InsumoResponse>([]);

  constructor() {
    effect(() => {
      this.dataSource.data = this.insumosFiltrados();
    });
    effect(() => {
      this.dataSource.paginator = this.paginador() ?? null;
      this.dataSource.sort = this.orden() ?? null;
    });
  }

  ngOnInit(): void {
    this.cargar();
  }

  protected etiquetaUnidad(unidad: UnidadMedida): string {
    return ETIQUETAS_UNIDAD[unidad];
  }

  protected buscar(texto: string): void {
    this.filtro.set(texto);
  }

  protected nuevoInsumo(): void {
    this.abrirFormulario(null);
  }

  protected editar(insumo: InsumoResponse): void {
    this.abrirFormulario(insumo);
  }

  protected eliminar(insumo: InsumoResponse): void {
    const datos: DatosConfirmacion = {
      titulo: 'Eliminar insumo',
      mensaje: `¿Eliminar el insumo "${insumo.nombre}"?`,
      textoConfirmar: 'Eliminar'
    };

    this.dialog
      .open<DialogoConfirmacion, DatosConfirmacion, boolean>(DialogoConfirmacion, { data: datos })
      .afterClosed()
      .subscribe((confirmado) => {
        if (confirmado) {
          this.insumoService.eliminar(insumo.id).subscribe({
            next: () => this.cargar(),
            error: () => undefined
          });
        }
      });
  }

  private abrirFormulario(insumo: InsumoResponse | null): void {
    this.dialog
      .open<DialogoInsumo, InsumoResponse | null, boolean>(DialogoInsumo, {
        width: '560px',
        data: insumo
      })
      .afterClosed()
      .subscribe((guardado) => {
        if (guardado) {
          this.cargar();
        }
      });
  }

  private cargar(): void {
    this.cargando.set(true);
    this.insumoService.listar().subscribe({
      next: (insumos) => {
        this.insumos.set(insumos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }
}
