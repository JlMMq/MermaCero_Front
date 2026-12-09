import { normalizarTexto } from './texto';

export function filtrarPorNombre<T extends { nombre: string }>(elementos: T[], texto: string): T[] {
  const buscado = normalizarTexto(texto);
  if (!buscado) {
    return elementos;
  }
  return elementos.filter((elemento) => normalizarTexto(elemento.nombre).includes(buscado));
}
