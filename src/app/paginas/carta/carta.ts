import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, OnInit, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { filtrarPorNombre } from '../../compartido/utilidades/filtro';
import { esMargenNegativo } from '../../compartido/utilidades/margen';
import { PlatoResponse } from '../../modelos/plato-response';
import { PlatoService } from '../../servicios/plato';
import { DialogoPlato } from './dialogo-plato/dialogo-plato';
import { PanelReceta } from './panel-receta/panel-receta';

const FILAS_POR_PAGINA = 10;

@Component({
  selector: 'app-carta',
  imports: [
    CurrencyPipe,
    DecimalPipe,
    PanelReceta,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './carta.html',
  styleUrl: './carta.scss'
})
export class Carta implements OnInit {
  private readonly platoService = inject(PlatoService);
  private readonly dialog = inject(MatDialog);

  private readonly paginador = viewChild(MatPaginator);
  private readonly orden = viewChild(MatSort);

  protected readonly columnas = ['nombre', 'categoria', 'precioVenta', 'costoEstimado', 'margen', 'acciones'];
  protected readonly filasPorPagina = FILAS_POR_PAGINA;
  protected readonly esMargenNegativo = esMargenNegativo;

  protected readonly platos = signal<PlatoResponse[]>([]);
  protected readonly filtro = signal('');
  protected readonly cargando = signal(false);
  protected readonly platoSeleccionado = signal<PlatoResponse | null>(null);
  protected readonly platosFiltrados = computed(() => filtrarPorNombre(this.platos(), this.filtro()));
  protected readonly paginadorVisible = computed(
    () => this.platosFiltrados().length > FILAS_POR_PAGINA
  );
  protected readonly dataSource = new MatTableDataSource<PlatoResponse>([]);

  constructor() {
    effect(() => {
      this.dataSource.data = this.platosFiltrados();
    });
    effect(() => {
      this.dataSource.paginator = this.paginador() ?? null;
      this.dataSource.sort = this.orden() ?? null;
    });
  }

  ngOnInit(): void {
    this.cargar();
  }

  protected buscar(texto: string): void {
    this.filtro.set(texto);
  }

  protected seleccionar(plato: PlatoResponse): void {
    this.platoSeleccionado.set(plato);
  }

  protected estaSeleccionado(plato: PlatoResponse): boolean {
    return this.platoSeleccionado()?.id === plato.id;
  }

  protected alGuardarReceta(): void {
    this.cargar();
  }

  protected nuevoPlato(): void {
    this.abrirFormulario(null);
  }

  protected editar(plato: PlatoResponse): void {
    this.abrirFormulario(plato);
  }

  private abrirFormulario(plato: PlatoResponse | null): void {
    this.dialog
      .open<DialogoPlato, PlatoResponse | null, boolean>(DialogoPlato, {
        width: '560px',
        data: plato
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
    this.platoService.listar().subscribe({
      next: (platos) => {
        this.platos.set(platos);
        this.actualizarSeleccion(platos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  private actualizarSeleccion(platos: PlatoResponse[]): void {
    const seleccionado = this.platoSeleccionado();
    if (seleccionado) {
      this.platoSeleccionado.set(platos.find((plato) => plato.id === seleccionado.id) ?? null);
    }
  }
}
