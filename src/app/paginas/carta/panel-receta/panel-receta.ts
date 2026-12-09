import { CurrencyPipe, DecimalPipe } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { esMargenNegativo } from '../../../compartido/utilidades/margen';
import { maximoDecimales, mayorQueCero } from '../../../compartido/utilidades/validadores';
import { CostoPlatoResponse } from '../../../modelos/costo-plato-response';
import { InsumoResponse } from '../../../modelos/insumo-response';
import { PlatoResponse } from '../../../modelos/plato-response';
import { RecetaRequest } from '../../../modelos/receta-request';
import { ETIQUETAS_UNIDAD } from '../../../modelos/unidad-medida';
import { InsumoService } from '../../../servicios/insumo';
import { PlatoService } from '../../../servicios/plato';
import { sinInsumosRepetidos } from './receta-validadores';

const DECIMALES_CANTIDAD = 3;

type FilaReceta = FormGroup<{
  insumoId: FormControl<number | null>;
  cantidad: FormControl<number | null>;
}>;

@Component({
  selector: 'app-panel-receta',
  imports: [
    CurrencyPipe,
    DecimalPipe,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './panel-receta.html',
  styleUrl: './panel-receta.scss'
})
export class PanelReceta {
  private readonly fb = inject(FormBuilder);
  private readonly platoService = inject(PlatoService);
  private readonly insumoService = inject(InsumoService);

  readonly plato = input<PlatoResponse | null>(null);
  readonly recetaGuardada = output<void>();

  private readonly platoId = computed(() => this.plato()?.id ?? null);

  protected readonly insumos = signal<InsumoResponse[]>([]);
  protected readonly costo = signal<CostoPlatoResponse | null>(null);
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly esMargenNegativo = esMargenNegativo;

  protected readonly detalles = this.fb.array<FilaReceta>([], [sinInsumosRepetidos]);

  constructor() {
    effect(() => {
      const identificador = this.platoId();
      untracked(() => this.cargarCosto(identificador));
    });
    this.cargarInsumos();
  }

  protected agregarInsumo(): void {
    this.detalles.push(this.crearFila(null, null));
  }

  protected quitarInsumo(indice: number): void {
    this.detalles.removeAt(indice);
  }

  protected estaUsado(insumoId: number, fila: FilaReceta): boolean {
    return this.detalles.controls.some(
      (otra) => otra !== fila && otra.controls.insumoId.value === insumoId
    );
  }

  protected etiquetaUnidad(fila: FilaReceta): string {
    const insumoId = fila.controls.insumoId.value;
    const insumo = this.insumos().find((candidato) => candidato.id === insumoId);
    if (insumo) {
      return ETIQUETAS_UNIDAD[insumo.unidadMedida];
    }
    const detalle = this.costo()?.detalles.find((candidato) => candidato.insumoId === insumoId);
    return detalle ? ETIQUETAS_UNIDAD[detalle.unidadMedida] : '';
  }

  protected puedeGuardar(): boolean {
    return this.detalles.length > 0 && this.detalles.valid && !this.guardando();
  }

  protected guardar(): void {
    const plato = this.plato();
    if (!plato || !this.puedeGuardar()) {
      this.detalles.markAllAsTouched();
      return;
    }

    const receta: RecetaRequest = {
      detalles: this.detalles.controls.map((fila) => ({
        insumoId: fila.controls.insumoId.value as number,
        cantidad: fila.controls.cantidad.value as number
      }))
    };

    this.guardando.set(true);
    this.platoService.guardarReceta(plato.id, receta).subscribe({
      next: (respuesta) => {
        this.aplicarCosto(respuesta);
        this.guardando.set(false);
        this.recetaGuardada.emit();
      },
      error: () => this.guardando.set(false)
    });
  }

  private cargarCosto(identificador: number | null): void {
    this.costo.set(null);
    this.detalles.clear();
    this.cargando.set(false);
    if (identificador === null) {
      return;
    }

    this.cargando.set(true);
    this.platoService.obtenerCosto(identificador).subscribe({
      next: (respuesta) => {
        if (this.platoId() === identificador) {
          this.aplicarCosto(respuesta);
          this.cargando.set(false);
        }
      },
      error: () => {
        if (this.platoId() === identificador) {
          this.cargando.set(false);
        }
      }
    });
  }

  private aplicarCosto(respuesta: CostoPlatoResponse): void {
    this.costo.set(respuesta);
    this.detalles.clear();
    respuesta.detalles.forEach((detalle) =>
      this.detalles.push(this.crearFila(detalle.insumoId, detalle.cantidad))
    );
    this.detalles.markAsPristine();
  }

  private crearFila(insumoId: number | null, cantidad: number | null): FilaReceta {
    return this.fb.group({
      insumoId: this.fb.control<number | null>(insumoId, [Validators.required]),
      cantidad: this.fb.control<number | null>(cantidad, [
        Validators.required,
        mayorQueCero,
        maximoDecimales(DECIMALES_CANTIDAD)
      ])
    });
  }

  private cargarInsumos(): void {
    this.insumoService.listar().subscribe({
      next: (insumos) => this.insumos.set(insumos),
      error: () => undefined
    });
  }
}
