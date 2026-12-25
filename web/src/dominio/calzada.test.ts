import { describe, expect, it } from 'vitest';
import { aIgualDistancia, porLaCalzada, trazo } from './calzada';

describe('la calzada', () => {
  it('cada tramo es la misma curva: entra por arriba, pasa por el hito y sale por abajo', () => {
    expect(trazo()).toBe('M50 0C50 25 84 25 84 50C84 75 50 75 50 100');
  });

  it('de una parada a la siguiente: baja desde el hito, cruza al tramo de abajo y sube por su curva hasta el otro hito', () => {
    const ruta = porLaCalzada(0, 1);
    expect(ruta[0]).toEqual({ parada: 0, x: 84, y: 50 });
    expect(ruta).toContainEqual({ parada: 0, x: 67, y: 75 });
    expect(ruta).toContainEqual({ parada: 0, x: 50, y: 100 });
    expect(ruta).toContainEqual({ parada: 1, x: 50, y: 0 });
    expect(ruta).toContainEqual({ parada: 1, x: 67, y: 25 });
    expect(ruta.at(-1)).toEqual({ parada: 1, x: 84, y: 50 });
    expect(ruta).toHaveLength(18);
  });

  it('si salta paradas, recorre entera la de en medio sin repetir su hito', () => {
    const ruta = porLaCalzada(0, 2);
    expect(ruta.filter((p) => p.parada === 1)).toHaveLength(17);
    expect(ruta.filter((p) => p.parada === 1 && p.x === 84 && p.y === 50)).toHaveLength(1);
    expect(ruta.at(-1)).toEqual({ parada: 2, x: 84, y: 50 });
  });

  it('hacia atrás es el mismo camino al revés, y quedarse no es andar', () => {
    expect(porLaCalzada(2, 0)).toEqual(porLaCalzada(0, 2).toReversed());
    expect(porLaCalzada(3, 3)).toEqual([]);
  });
});

describe('repartir el paso', () => {
  it('pone los puntos a la misma distancia, para que ande a la misma velocidad en la curva y en la recta', () => {
    expect(aIgualDistancia([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 10, y: 0 }], 3)).toEqual([{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 10, y: 0 }]);
    const esquina = aIgualDistancia([{ x: 0, y: 0 }, { x: 0, y: 4 }, { x: 3, y: 4 }], 8);
    expect(esquina).toEqual([[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4], [3, 4]].map(([x, y]) => ({ x, y })));
  });
  it('un punto repetido no lo frena ni lo pierde', () => {
    expect(aIgualDistancia([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 4, y: 0 }], 3)).toEqual([{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 4, y: 0 }]);
  });
  it('con menos de dos puntos, o sin distancia, no hay nada que repartir', () => {
    expect(aIgualDistancia([{ x: 2, y: 2 }], 5)).toEqual([{ x: 2, y: 2 }]);
    expect(aIgualDistancia([{ x: 2, y: 2 }, { x: 2, y: 2 }], 3)).toEqual([{ x: 2, y: 2 }, { x: 2, y: 2 }]);
  });
});
