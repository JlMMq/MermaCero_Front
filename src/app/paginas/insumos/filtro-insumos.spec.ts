import { InsumoResponse } from '../../modelos/insumo-response';
import { filtrarPorNombre } from './filtro-insumos';

describe('filtrarPorNombre', () => {
  function insumo(id: number, nombre: string): InsumoResponse {
    return {
      id,
      nombre,
      unidadMedida: 'KG',
      categoria: 'Verduras',
      stockActual: 10,
      stockMinimo: 5,
      costoUnitario: 1
    };
  }

  const insumos = [insumo(1, 'Ají amarillo'), insumo(2, 'Arroz'), insumo(3, 'Pollo entero')];

  it('debe devolver todos los insumos cuando el texto está vacío', () => {
    expect(filtrarPorNombre(insumos, '')).toEqual(insumos);
    expect(filtrarPorNombre(insumos, '   ')).toEqual(insumos);
  });

  it('debe ignorar mayúsculas y tildes', () => {
    expect(filtrarPorNombre(insumos, 'AJI').map((i) => i.id)).toEqual([1]);
    expect(filtrarPorNombre(insumos, 'ají').map((i) => i.id)).toEqual([1]);
  });

  it('debe buscar coincidencias parciales dentro del nombre', () => {
    expect(filtrarPorNombre(insumos, 'entero').map((i) => i.id)).toEqual([3]);
  });

  it('debe devolver una lista vacía cuando nada coincide', () => {
    expect(filtrarPorNombre(insumos, 'zzz')).toEqual([]);
  });
});
