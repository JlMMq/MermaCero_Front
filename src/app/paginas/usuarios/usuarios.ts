import { Component, computed, effect, inject, OnInit, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import {
  DatosConfirmacion,
  DialogoConfirmacion
} from '../../compartido/dialogo-confirmacion/dialogo-confirmacion';
import { ETIQUETAS_ROL, Rol } from '../../modelos/rol';
import { UsuarioResponse } from '../../modelos/usuario-response';
import { UsuarioService } from '../../servicios/usuario';
import { DialogoUsuario } from './dialogo-usuario/dialogo-usuario';

const FILAS_POR_PAGINA = 10;

@Component({
  selector: 'app-usuarios',
  imports: [MatTableModule, MatPaginatorModule, MatButtonModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss'
})
export class Usuarios implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly dialog = inject(MatDialog);

  private readonly paginador = viewChild(MatPaginator);

  protected readonly columnas = ['nombre', 'email', 'rol', 'estado', 'acciones'];
  protected readonly filasPorPagina = FILAS_POR_PAGINA;

  protected readonly usuarios = signal<UsuarioResponse[]>([]);
  protected readonly cargando = signal(false);
  protected readonly paginadorVisible = computed(() => this.usuarios().length > FILAS_POR_PAGINA);
  protected readonly dataSource = new MatTableDataSource<UsuarioResponse>([]);

  constructor() {
    effect(() => {
      this.dataSource.data = this.usuarios();
    });
    effect(() => {
      this.dataSource.paginator = this.paginador() ?? null;
    });
  }

  ngOnInit(): void {
    this.cargar();
  }

  protected etiquetaRol(rol: Rol): string {
    return ETIQUETAS_ROL[rol];
  }

  protected nuevoUsuario(): void {
    this.abrirFormulario(null);
  }

  protected editar(usuario: UsuarioResponse): void {
    this.abrirFormulario(usuario);
  }

  protected cambiarEstado(usuario: UsuarioResponse): void {
    const datos: DatosConfirmacion = usuario.activo
      ? {
          titulo: 'Desactivar usuario',
          mensaje: `¿Desactivar a ${usuario.nombre}? No podrá iniciar sesión.`,
          textoConfirmar: 'Desactivar'
        }
      : {
          titulo: 'Activar usuario',
          mensaje: `¿Activar a ${usuario.nombre}?`,
          textoConfirmar: 'Activar'
        };

    this.dialog
      .open<DialogoConfirmacion, DatosConfirmacion, boolean>(DialogoConfirmacion, { data: datos })
      .afterClosed()
      .subscribe((confirmado) => {
        if (confirmado) {
          this.usuarioService
            .actualizar(usuario.id, {
              nombre: usuario.nombre,
              email: usuario.email,
              rol: usuario.rol,
              activo: !usuario.activo
            })
            .subscribe({
              next: () => this.cargar(),
              error: () => undefined
            });
        }
      });
  }

  private abrirFormulario(usuario: UsuarioResponse | null): void {
    this.dialog
      .open<DialogoUsuario, UsuarioResponse | null, boolean>(DialogoUsuario, {
        width: '520px',
        data: usuario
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
    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }
}
