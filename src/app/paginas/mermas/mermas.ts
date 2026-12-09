import { DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, effect, inject, OnInit, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { formatearFechaIso, hoy } from '../../compartido/utilidades/fechas';
import { textoOpcionLote } from '../../compartido/utilidades/lotes';
import { mayorQueCero, maximoDecimales } from '../../compartido/utilidades/validadores';
import { InsumoResponse } from '../../modelos/insumo-response';
import { LoteResponse } from '../../modelos/lote-response';
import { MermaRequest } from '../../modelos/merma-request';
import { MermaResponse } from '../../modelos/merma-response';
import { ETIQUETAS_MOTIVO, MOTIVOS_MERMA, MotivoMerma } from '../../modelos/motivo-merma';
import { ETIQUETAS_UNIDAD, UnidadMedida } from '../../modelos/unidad-medida';
import { InsumoService } from '../../servicios/insumo';
import { LoteService } from '../../servicios/lote';
import { MermaService } from '../../servicios/merma';

const FILAS_POR_PAGINA = 10;
const DECIMALES_CANTIDAD = 3;

@Component({
  selector: 'app-mermas',
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './mermas.html',
  styleUrl: './mermas.scss'
})
export class Mermas implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly insumoService = inject(InsumoService);
  private readonly loteService = inject(LoteService);
  private readonly mermaService = inject(MermaService);

  private readonly paginador = viewChild(MatPaginator);
  private readonly directivaFormulario = viewChild(FormGroupDirective);

  protected readonly motivos = MOTIVOS_MERMA;
  protected readonly etiquetasMotivo = ETIQUETAS_MOTIVO;
  protected readonly textoOpcionLote = textoOpcionLote;
  protected readonly columnas = ['insumo', 'cantidad', 'motivo', 'costo', 'usuario'];
  protected readonly filasPorPagina = FILAS_POR_PAGINA;

  protected readonly insumos = signal<InsumoResponse[]>([]);
  protected readonly lotes = signal<LoteResponse[]>([]);
  protected readonly loteSeleccionado = signal<LoteResponse | null>(null);
  protected readonly insumoElegido = signal(false);
  protected readonly cargandoLotes = signal(false);
  protected readonly mermas = signal<MermaResponse[]>([]);
  protected readonly cargandoMermas = signal(false);
  protected readonly enviando = signal(false);
  protected readonly paginadorVisible = computed(() => this.mermas().length > FILAS_POR_PAGINA);
  protected readonly sinLotes = computed(
    () => this.insumoElegido() && !this.cargandoLotes() && this.lotes().length === 0
  );
  protected readonly unidadLote = computed(() => {
    const lote = this.loteSeleccionado();
    return lote === null ? '' : ETIQUETAS_UNIDAD[lote.unidadMedida];
  });
  protected readonly dataSource = new MatTableDataSource<MermaResponse>([]);

  protected readonly formularioMerma = this.fb.group({
    insumoId: this.fb.control<number | null>(null, [Validators.required]),
    loteId: this.fb.control<number | null>({ value: null, disabled: true }, [Validators.required]),
    cantidad: this.fb.control<number | null>(null, [
      Validators.required,
      mayorQueCero,
      maximoDecimales(DECIMALES_CANTIDAD),
      (control: AbstractControl): ValidationErrors | null => this.validarDisponible(control)
    ]),
    motivo: this.fb.control<MotivoMerma | null>(null, [Validators.required])
  });

  constructor() {
    effect(() => {
      this.dataSource.data = this.mermas();
    });
    effect(() => {
      this.dataSource.paginator = this.paginador() ?? null;
    });

    this.formularioMerma.controls.insumoId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((insumoId) => this.alCambiarInsumo(insumoId));

    this.formularioMerma.controls.loteId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((loteId) => {
        this.loteSeleccionado.set(this.lotes().find((lote) => lote.id === loteId) ?? null);
        this.formularioMerma.controls.cantidad.updateValueAndValidity();
      });
  }

  ngOnInit(): void {
    this.insumoService.listar().subscribe((insumos) => this.insumos.set(insumos));
    this.cargarMermas();
  }

  protected etiquetaMotivo(motivo: MotivoMerma): string {
    return ETIQUETAS_MOTIVO[motivo];
  }

  protected etiquetaUnidad(unidad: UnidadMedida): string {
    return ETIQUETAS_UNIDAD[unidad];
  }

  protected registrar(): void {
    if (this.formularioMerma.invalid) {
      this.formularioMerma.markAllAsTouched();
      return;
    }

    const valores = this.formularioMerma.getRawValue();
    const solicitud: MermaRequest = {
      loteId: valores.loteId as number,
      cantidad: valores.cantidad as number,
      motivo: valores.motivo as MotivoMerma
    };

    this.enviando.set(true);
    this.mermaService.registrar(solicitud).subscribe({
      next: () => {
        this.enviando.set(false);
        this.directivaFormulario()?.resetForm({
          insumoId: valores.insumoId,
          loteId: null,
          cantidad: null,
          motivo: null
        });
        this.cargarMermas();
      },
      error: () => this.enviando.set(false)
    });
  }

  private validarDisponible(control: AbstractControl): ValidationErrors | null {
    const valor = control.value;
    const lote = this.loteSeleccionado();
    if (typeof valor !== 'number' || lote === null || valor <= lote.cantidadDisponible) {
      return null;
    }
    return { mayorQueDisponible: { disponible: lote.cantidadDisponible } };
  }

  private alCambiarInsumo(insumoId: number | null): void {
    const { loteId, cantidad } = this.formularioMerma.controls;
    loteId.reset({ value: null, disabled: true });
    cantidad.reset(null);
    this.lotes.set([]);
    this.insumoElegido.set(insumoId !== null);
    if (insumoId !== null) {
      this.cargarLotes(insumoId);
    }
  }

  private cargarLotes(insumoId: number): void {
    this.cargandoLotes.set(true);
    this.loteService.listarPorInsumo(insumoId).subscribe({
      next: (lotes) => {
        this.lotes.set(lotes);
        this.cargandoLotes.set(false);
        if (lotes.length > 0) {
          this.formularioMerma.controls.loteId.enable({ emitEvent: false });
        }
      },
      error: () => this.cargandoLotes.set(false)
    });
  }

  private cargarMermas(): void {
    this.cargandoMermas.set(true);
    this.mermaService.listarPorFecha(formatearFechaIso(hoy())).subscribe({
      next: (mermas) => {
        this.mermas.set(mermas);
        this.cargandoMermas.set(false);
      },
      error: () => this.cargandoMermas.set(false)
    });
  }
}
