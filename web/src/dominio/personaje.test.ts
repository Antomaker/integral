import { describe, expect, it } from 'vitest';
import type { Intento } from './progreso';
import type { Solar } from './ciudad';
import type { Etapa } from './contenido';
import type { Tramo } from './formacion';
import { ANIMO, DURACION, FIN, paradasDeSolares, paradasDeTramos, pasosDe, reaccionA, recorrido, type ParadaDelCamino } from './personaje';

const AHORA = Date.parse('2026-12-11T12:00:00.000Z');
const intento = (actividad: string, acierto: boolean, minutos = 1, id = actividad): Intento =>
  ({ id, actividad, acierto, fecha: new Date(AHORA - minutos * 60_000).toISOString() });
const parada = (titulo: string, ids: string[], hechas: number, completa = false): ParadaDelCamino => ({ titulo, ids, hechas, total: ids.length, completa });
const camino = [parada('Uno', ['a1', 'a2'], 2, true), parada('Dos', ['b1', 'b2', 'b3'], 1), parada('Tres', ['c1'], 0)];

describe('el constructor en el camino', () => {
  it('sin nada reciente, llega andando a la primera parada sin terminar y se pone a construir', () => {
    expect(recorrido(camino, [], AHORA)).toEqual({ desde: 0, hasta: 1, gesto: 'construir', mensaje: 'Seguimos con «Dos»: 1 de 3.' });
    expect(recorrido(camino, [intento('b1', false, 11)], AHORA).gesto).toBe('construir');
  });
  it('si la parada aún no se puede empezar, lo dice en vez de contar', () => {
    const cerrada = [camino[0] as ParadaDelCamino, { ...parada('Dos', ['b1'], 0), aviso: 'Para entrar aquí, gana antes el escudo «Java · Objetos».' }];
    expect(recorrido(cerrada, [], AHORA).mensaje).toBe('Para entrar aquí, gana antes el escudo «Java · Objetos».');
  });
  it('al empezar, aparece en la primera y ahí construye', () => {
    expect(recorrido([parada('Uno', ['a1'], 0)], [], AHORA)).toMatchObject({ desde: 0, hasta: 0 });
  });
  it('si acabas de fallar, se cae donde fallaste y te anima', () => {
    const { desde, hasta, gesto, mensaje } = recorrido(camino, [intento('a1', true, 5), intento('b2', false, 2)], AHORA);
    expect([desde, hasta, gesto]).toEqual([1, 1, 'caerse']);
    expect(ANIMO).toContain(mensaje);
  });
  it('si acabas de terminar una parada, la celebra y anda a la siguiente', () => {
    const { desde, hasta, gesto, mensaje } = recorrido(camino, [intento('b1', false, 9), intento('a2', true, 1)], AHORA);
    expect([desde, hasta, gesto]).toEqual([0, 1, 'celebrar']);
    expect(mensaje).toContain('«Uno»');
  });
  it('un acierto que no termina nada suma un ladrillo', () => {
    expect(recorrido(camino, [intento('b1', true, 1)], AHORA)).toEqual({ desde: 0, hasta: 1, gesto: 'construir', mensaje: 'Un ladrillo más en «Dos»: 1 de 3.' });
  });
  it('lo que no es del camino no cuenta', () => {
    expect(recorrido(camino, [intento('otra', false, 1)], AHORA).gesto).toBe('construir');
  });
  it('con todo terminado, se queda en la última celebrándolo', () => {
    const hecho = [parada('Uno', ['a1'], 1, true), parada('Dos', ['b1'], 1, true)];
    expect(recorrido(hecho, [], AHORA)).toEqual({ desde: 1, hasta: 1, gesto: 'celebrar', mensaje: 'Camino terminado. Todo lo de aquí está en pie.' });
  });
  it('el último intento manda, aunque llegue desordenado; con la misma hora, el que se guardó después', () => {
    expect(recorrido(camino, [intento('b2', false, 1), intento('b1', true, 3)], AHORA).gesto).toBe('caerse');
    expect(recorrido(camino, [intento('b2', false, 1), intento('b1', true, 1)], AHORA).gesto).toBe('construir');
  });
  it('diez minutos justos todavía cuentan', () => {
    expect(recorrido(camino, [intento('b2', false, 10)], AHORA).gesto).toBe('caerse');
  });
  it('un acierto más adelante lo lleva hasta allí', () => {
    const largo = [...camino.slice(0, 2), parada('Tres', ['c1', 'c2'], 1)];
    expect(recorrido(largo, [intento('c1', true, 1)], AHORA)).toMatchObject({ desde: 1, hasta: 2, mensaje: 'Un ladrillo más en «Tres»: 1 de 2.' });
  });
});

describe('el constructor tras un intento', () => {
  it('fallar: se cae y anima, con frases que cambian de un intento a otro', () => {
    const ids = ['a', 'b', 'c', 'd', 'e'];
    expect(ids.map((id) => reaccionA({ id, acierto: false }, 'sigue').gesto)).toEqual(ids.map(() => 'caerse'));
    expect(reaccionA({ id: 'ab', acierto: false }, 'sigue')).toEqual(reaccionA({ id: 'ba', acierto: false }, 'sigue'));
    const frases = (acierto: boolean) => new Set(ids.map((id) => reaccionA({ id, acierto }, 'termina').mensaje));
    expect(frases(false)).toEqual(new Set(ANIMO));
    expect(frases(true)).toEqual(new Set(FIN));
    expect([...ANIMO, ...FIN].every((f) => f.length > 20)).toBe(true);
  });
  it('acertar suma; terminar lo celebra', () => {
    expect(reaccionA({ id: 'x', acierto: true }, 'sigue')).toEqual({ gesto: 'construir', mensaje: 'Un ladrillo más. Sigue así.' });
    expect(reaccionA({ id: 'x', acierto: true }, 'termina')).toMatchObject({ gesto: 'celebrar' });
    expect(reaccionA({ id: 'x', acierto: false }, 'termina')).toMatchObject({ gesto: 'caerse' });
  });
});

describe('la secuencia en pantalla', () => {
  const r = (desde: number, hasta: number, gesto: 'construir' | 'caerse' | 'celebrar') => ({ desde, hasta, gesto, mensaje: 'm' });
  it('construir: anda hasta su parada, si no está ya, y construye', () => {
    expect(pasosDe(r(0, 1, 'construir'))).toEqual([{ parada: 1, clip: 'andar' }, { parada: 1, clip: 'construir' }]);
    expect(pasosDe(r(2, 2, 'construir'))).toEqual([{ parada: 2, clip: 'construir' }]);
  });
  it('caerse o celebrar: primero el gesto, donde pasó; luego, a la siguiente a construir', () => {
    expect(pasosDe(r(3, 3, 'caerse'))).toEqual([{ parada: 3, clip: 'caerse' }]);
    expect(pasosDe(r(0, 1, 'celebrar'))).toEqual([{ parada: 0, clip: 'celebrar' }, { parada: 1, clip: 'andar' }, { parada: 1, clip: 'construir' }]);
  });
  it('cada gesto dura lo que su animación, y ninguno pasa de cinco segundos', () => {
    expect(DURACION).toEqual({ andar: 2, construir: 2.4, caerse: 3, celebrar: 2.4 });
  });
});

describe('las paradas de cada camino', () => {
  const etapa = (id: string, actividades: string[]): Etapa => ({
    id, titulo: id.toUpperCase(), resumen: 'r', ruta: 'java', capitulo: 1, requiere: [], escudos: [], pasos: [],
    actividades: actividades.map((a) => ({ tipo: 'atlas', id: a, titulo: a, conceptos: ['c'], leccion: 'x' })),
  });
  const solar = (estado: Solar['estado'], e?: Etapa, escudos: Solar['escudos'] = []): Solar => ({ id: 's', titulo: 'La torre', estado, capitulo: 0, etapa: e, faltan: [], escudos });
  it('en la tienda, cada etapa cuenta sus actividades; lo que pide un escudo lo avisa; lo no escrito se salta', () => {
    const escudos = [{ id: 'java-objetos', titulo: 'Java · Objetos' }, { id: 'x', titulo: 'X' }];
    expect(paradasDeSolares([solar('levantada', etapa('a', ['a1', 'a2'])), solar('parcela', etapa('b', ['b1']), escudos), solar('parcela')], new Set(['a1', 'b1']))).toEqual([
      { titulo: 'A', ids: ['a1', 'a2'], hechas: 1, total: 2, completa: true },
      { titulo: 'B', ids: ['b1'], hechas: 1, total: 1, completa: false, aviso: 'Para entrar en «B», gana antes el escudo «Java · Objetos» y «X».' },
      { titulo: 'La torre', ids: [], hechas: 0, total: 0, completa: true },
    ]);
  });
  it('en una formación, cada tramo cuenta la práctica y, cuando toca, manda al examen', () => {
    const pregunta = (id: string) => ({ id, tema: 't', conceptos: [], enunciado: '', correcta: '', distractores: [], explicacion: '', fuente: '', verificada: false });
    const tramo = (id: string, preguntas: string[]): Tramo => ({ id, titulo: id, resumen: '', pedidoPor: [], libre: false, temas: [{ id: 't', titulo: 'T', archivo: '', preguntas: preguntas.map(pregunta) }] });
    expect(paradasDeTramos([tramo('uno', ['p1', 'p2']), tramo('dos', ['q1']), tramo('tres', ['r1'])], new Set(['p1', 'escudo-uno', 'q1']))).toEqual([
      { titulo: 'uno', ids: ['p1', 'p2', 'escudo-uno'], hechas: 1, total: 2, completa: true },
      { titulo: 'dos', ids: ['q1', 'escudo-dos'], hechas: 1, total: 1, completa: false, aviso: 'Te toca el examen de «dos».' },
      { titulo: 'tres', ids: ['r1', 'escudo-tres'], hechas: 0, total: 1, completa: false },
    ]);
  });
});
