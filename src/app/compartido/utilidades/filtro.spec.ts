import { filtrarPorNombre } from './filtro';

describe('filtrarPorNombre', () => {
  interface Elemento {
    id: number;
    nombre: string;
  }

  const elementos: Elemento[] = [
    { id: 1, nombre: 'Ají amarillo' },
    { id: 2, nombre: 'Arroz' },
    { id: 3, nombre: 'Pollo entero' }
  ];

  it('debe devolver todos los elementos cuando el texto está vacío', () => {
    expect(filtrarPorNombre(elementos, '')).toEqual(elementos);
    expect(filtrarPorNombre(elementos, '   ')).toEqual(elementos);
  });

  it('debe ignorar mayúsculas y tildes', () => {
    expect(filtrarPorNombre(elementos, 'AJI').map((e) => e.id)).toEqual([1]);
    expect(filtrarPorNombre(elementos, 'ají').map((e) => e.id)).toEqual([1]);
  });

  it('debe buscar coincidencias parciales dentro del nombre', () => {
    expect(filtrarPorNombre(elementos, 'entero').map((e) => e.id)).toEqual([3]);
  });

  it('debe devolver una lista vacía cuando nada coincide', () => {
    expect(filtrarPorNombre(elementos, 'zzz')).toEqual([]);
  });
});
