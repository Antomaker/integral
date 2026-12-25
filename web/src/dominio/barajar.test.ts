import { expect, it } from 'vitest';
import { barajar } from './barajar';

it('conserva las opciones y no toca la lista original', () => {
  const lista = ['a', 'b', 'c', 'd'];
  expect(barajar(lista, Math.random).toSorted()).toEqual(lista);
  expect(lista).toEqual(['a', 'b', 'c', 'd']);
});
it('el azar decide el orden', () => {
  expect(barajar(['a', 'b', 'c'], () => 0)).toEqual(['a', 'b', 'c']);
  expect(barajar(['a', 'b', 'c'], () => 0.999)).toEqual(['c', 'b', 'a']);
});
it('la primera opción cae en cualquier posición con la misma frecuencia', () => {
  const veces = [0, 0, 0, 0];
  for (let i = 0; i < 8000; i++) {
    const donde = barajar([0, 1, 2, 3], Math.random).indexOf(0);
    veces[donde] = (veces[donde] ?? 0) + 1;
  }
  for (const v of veces) expect(Math.abs(v - 2000)).toBeLessThan(300);
});
