import { describe, expect, it } from 'vitest';
import { alternar, enEstudio, leerEstudio } from './estudio';
import type { Formacion } from './formacion';

const formacion = (id: string): Formacion => ({
  id, titulo: id, grupo: 'g', resumen: 'r',
  tramos: ['a', 'b'].map((t) => ({ id: `${id}-${t}`, titulo: t, resumen: 'r', pedidoPor: [], libre: false, temas: [] })),
});
const todas = ['java', 'docker', 'git'].map(formacion);
const ids = (elegidas: string[], hechas: string[]) => enEstudio(todas, elegidas, new Set(hechas)).map((f) => f.id);

describe('lo que se estudia', () => {
  it('es lo elegido, en el orden de siempre', () => {
    expect(ids([], [])).toEqual([]);
    expect(ids(['git', 'java'], [])).toEqual(['java', 'git']);
  });
  it('y también lo ya empezado, aunque no se haya elegido o se haya quitado', () => {
    expect(ids(['git'], ['escudo-docker-b'])).toEqual(['docker', 'git']);
  });
  it('elegir dos veces lo quita', () => {
    expect(alternar([], 'java')).toEqual(['java']);
    expect(alternar(['git', 'java'], 'git')).toEqual(['java']);
  });
  it.each(['', '{', '{"a":1}', '[1]'])('si lo guardado es «%s», no hay nada elegido', (texto) => {
    expect(leerEstudio(texto)).toEqual([]);
  });
  it('lo guardado se recupera', () => {
    expect(leerEstudio('["java","git"]')).toEqual(['java', 'git']);
  });
});
