import { describe, expect, it } from 'vitest';
import type { Banco } from './contenido';
import { corregir, leerSimulacro, responder, sortear, vence } from './simulacro';

const pregunta = (id: string, tema: string) => ({ id, tema, conceptos: ['c'], enunciado: '¿?', correcta: 'sí', distractores: ['no', 'quizá'], explicacion: 'x', fuente: 'f', verificada: true });
const banco: Banco & { simulacro: { preguntas: number; minutos: number } } = {
  id: 'java', titulo: 'Java', ruta: 'java', simulacro: { preguntas: 4, minutos: 25 },
  temas: { a: { titulo: 'Alfa' }, b: { titulo: 'Beta' }, z: { titulo: 'Zeta' } },
  preguntas: [...['a1', 'a2', 'a3', 'a4', 'a5', 'a6'].map((id) => pregunta(id, 'a')), pregunta('b1', 'b'), pregunta('z1', 'z')],
};
const INICIO = '2026-12-10T10:00:00.000Z';
const nuevo = (azar = Math.random) => sortear(banco, azar, { id: 's1', inicio: INICIO });

describe('sortear', () => {
  it('reparte las preguntas entre los temas y no repite', () => {
    for (let i = 0; i < 40; i++) {
      const ids = nuevo().preguntas.map((p) => p.id);
      expect(new Set(ids).size).toBe(4);
      expect(ids).toEqual(expect.arrayContaining(['b1', 'z1']));
    }
  });
  it('cada pregunta lleva todas sus opciones, en el orden que decide el azar', () => {
    expect(nuevo(() => 0).preguntas[0]?.opciones).toEqual(['sí', 'no', 'quizá']);
    expect(nuevo(() => 0.999).preguntas[0]?.opciones).toEqual(['quizá', 'no', 'sí']);
  });
  it('los temas salen mezclados y no siempre en el mismo orden', () => {
    const primeros = new Set(Array.from({ length: 60 }, () => nuevo().preguntas[0]?.id.charAt(0)));
    expect(primeros).toEqual(new Set(['a', 'b', 'z']));
  });
  it('empieza sin respuestas y termina cuando pasan sus minutos', () => {
    expect(nuevo()).toMatchObject({ id: 's1', banco: 'java', inicio: INICIO, respuestas: {} });
    expect(vence(nuevo(), banco)).toBe(Date.parse('2026-12-10T10:25:00.000Z'));
  });
});

describe('responder y corregir', () => {
  const mazo = { id: 's1', banco: 'java', inicio: INICIO, respuestas: {}, preguntas: ['a1', 'a2', 'b1', 'z1'].map((id) => ({ id, opciones: ['no', 'sí', 'quizá'] })) };
  const hecho = responder(responder(responder(mazo, 'a1', 'no'), 'a1', 'sí'), 'b1', 'no');

  it('se puede cambiar una respuesta sin tocar el original', () => {
    expect(hecho.respuestas).toEqual({ a1: 'sí', b1: 'no' });
    expect(mazo.respuestas).toEqual({});
  });
  it('da el resultado por tema y las falladas, con las que quedaron en blanco', () => {
    const nota = corregir(hecho, banco, 'FIN');
    expect(nota.aciertos).toBe(1);
    expect(nota.total).toBe(4);
    expect(nota.temas).toEqual([{ titulo: 'Alfa', aciertos: 1, total: 2 }, { titulo: 'Beta', aciertos: 0, total: 1 }, { titulo: 'Zeta', aciertos: 0, total: 1 }]);
    expect(nota.falladas.map((f) => [f.pregunta.id, f.respuesta])).toEqual([['a2', undefined], ['b1', 'no'], ['z1', undefined]]);
  });
  it('un tema que no salió no aparece', () => {
    expect(corregir({ ...mazo, preguntas: mazo.preguntas.slice(0, 2) }, banco, 'FIN').temas.map((t) => t.titulo)).toEqual(['Alfa']);
  });
  it('sus intentos tienen siempre el mismo id: entregar dos veces no duplica', () => {
    expect(corregir(hecho, banco, 'FIN').intentos).toEqual([
      { id: 's1-a1', actividad: 'a1', fecha: 'FIN', acierto: true },
      { id: 's1-a2', actividad: 'a2', fecha: 'FIN', acierto: false },
      { id: 's1-b1', actividad: 'b1', fecha: 'FIN', acierto: false },
      { id: 's1-z1', actividad: 'z1', fecha: 'FIN', acierto: false },
    ]);
  });
});

describe('leer el que estaba a medias', () => {
  const guardado = { id: 's1', banco: 'java', inicio: INICIO, respuestas: { a1: 'no' }, preguntas: [{ id: 'a1', opciones: ['sí', 'no', 'quizá'] }] };
  it('lo recupera tal cual', () => {
    expect(leerSimulacro(JSON.stringify(guardado), banco)).toEqual(guardado);
  });
  it.each([
    ['nada', null],
    ['algo roto', '{'],
    ['otra forma', '{"id":"s1"}'],
    ['el de otro banco', JSON.stringify({ ...guardado, banco: 'mongodb' })],
    ['uno con una pregunta que ya no existe', JSON.stringify({ ...guardado, preguntas: [...guardado.preguntas, { id: 'vieja', opciones: ['x'] }] })],
  ])('descarta %s', (_, texto) => {
    expect(leerSimulacro(texto, banco)).toBeUndefined();
  });
});
