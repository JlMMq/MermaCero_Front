import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { filtrarPorNombre } from '../../compartido/utilidades/filtro';
import { ErrorResponse } from '../../modelos/error-response';
import { PlatoResponse } from '../../modelos/plato-response';
import { VentaRequest } from '../../modelos/venta-request';
import { VentaResponse } from '../../modelos/venta-response';
import { PlatoService } from '../../servicios/plato';
import { VentaService } from '../../servicios/venta';
import {
  agregarPlato,
  cambiarCantidad,
  LineaPedido,
  quitarLinea,
  subtotalLinea,
  totalPrevio
} from './pedido';

const MENSAJE_STOCK_POR_DEFECTO = 'No hay stock suficiente para completar la venta.';

@Component({
  selector: 'app-caja',
  imports: [CurrencyPipe, DatePipe, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './caja.html',
  styleUrl: './caja.scss'
})
export class Caja implements OnInit {
  private readonly platoService = inject(PlatoService);
  private readonly ventaService = inject(VentaService);

  protected readonly platos = signal<PlatoResponse[]>([]);
  protected readonly filtro = signal('');
  protected readonly cargando = signal(false);
  protected readonly pedido = signal<LineaPedido[]>([]);
  protected readonly confirmando = signal(false);
  protected readonly resumen = signal<VentaResponse | null>(null);
  protected readonly errorStock = signal<string | null>(null);

  protected readonly platosDisponibles = computed(() =>
    this.platos().filter((plato) => plato.activo && plato.margen !== null)
  );
  protected readonly platosFiltrados = computed(() =>
    filtrarPorNombre(this.platosDisponibles(), this.filtro())
  );
  protected readonly totalPrevio = computed(() => totalPrevio(this.pedido()));
  protected readonly puedeConfirmar = computed(
    () => this.pedido().length > 0 && !this.confirmando()
  );

  protected readonly subtotalLinea = subtotalLinea;

  ngOnInit(): void {
    this.cargando.set(true);
    this.platoService.listar().subscribe({
      next: (platos) => {
        this.platos.set(platos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  protected buscar(texto: string): void {
    this.filtro.set(texto);
  }

  protected agregar(plato: PlatoResponse): void {
    this.modificarPedido((lineas) => agregarPlato(lineas, plato));
  }

  protected cambiarCantidad(linea: LineaPedido, variacion: number): void {
    this.modificarPedido((lineas) => cambiarCantidad(lineas, linea.plato.id, variacion));
  }

  protected quitar(linea: LineaPedido): void {
    this.modificarPedido((lineas) => quitarLinea(lineas, linea.plato.id));
  }

  protected confirmar(): void {
    if (!this.puedeConfirmar()) {
      return;
    }

    const solicitud: VentaRequest = {
      detalles: this.pedido().map((linea) => ({
        platoId: linea.plato.id,
        cantidad: linea.cantidad
      }))
    };

    this.errorStock.set(null);
    this.confirmando.set(true);
    this.ventaService.registrar(solicitud).subscribe({
      next: (venta) => {
        this.resumen.set(venta);
        this.pedido.set([]);
        this.confirmando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.confirmando.set(false);
        if (error.status === 422) {
          const cuerpo = error.error as Partial<ErrorResponse> | null;
          this.errorStock.set(cuerpo?.mensaje ?? MENSAJE_STOCK_POR_DEFECTO);
        }
      }
    });
  }

  protected cerrarResumen(): void {
    this.resumen.set(null);
  }

  private modificarPedido(cambio: (lineas: LineaPedido[]) => LineaPedido[]): void {
    this.pedido.update(cambio);
    this.errorStock.set(null);
  }
}
