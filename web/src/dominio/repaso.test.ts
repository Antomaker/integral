import { describe, expect, it } from 'vitest';
import type { Contenido } from './contenido';
import type { Intento } from './progreso';
import { contarPendientes, contarVistas, fichasDe, siguienteNueva, siguientePendiente, type Ficha } from './repaso';

const DIA = 86_400_000;
const HOY = Date.parse('2026-12-10T10:00:00.000Z');
const ficha = (id: string, conceptos = [id]): Ficha => ({
  conceptos, banco: undefined, tema: undefined,
  pregunta: { id, conceptos, enunciado: '¿?', correcta: 'sí', distractores: ['no', 'quizá'], explicacion: 'x', fuente: 'f', verificada: true },
});
const intento = (actividad: string, dias: number, datos: Partial<Intento> = {}): Intento =>
  ({ id: `${actividad}${dias}`, actividad, fecha: new Date(HOY + dias * DIA).toISOString(), acierto: true, confianza: 'seguro', ...datos });
const toca = (fichas: Ficha[], intentos: Intento[], dias = 0) => siguientePendiente(fichas, intentos, HOY + dias * DIA)?.pregunta.id;

describe('cuándo vuelve un concepto', () => {
  it('lo que nunca se ha respondido no está pendiente', () => {
    expect(toca([ficha('a')], [])).toBeUndefined();
  });
  it('cada acierto seguro y a su tiempo lo aleja: 1, 3, 7, 14 y 30 días', () => {
    const intentos: Intento[] = [];
    let dia = 0;
    for (const espera of [1, 3, 7, 14, 30, 30]) {
      intentos.push(intento('a', dia));
      expect(toca([ficha('a')], intentos, dia + espera - 0.01)).toBeUndefined();
      expect(toca([ficha('a')], intentos, dia + espera)).toBe('a');
      dia += espera;
    }
  });
  it('acertar antes de tiempo no lo aleja más', () => {
    expect(toca([ficha('a')], [intento('a', 0), intento('a', 0.5)], 1)).toBe('a');
  });
  it('acertar con dudas no sube de escalón: vuelve a la misma distancia, un día como poco', () => {
    const duda = { confianza: 'dude' } as const;
    expect(toca([ficha('a')], [intento('a', 0, duda)], 0.9)).toBeUndefined();
    expect(toca([ficha('a')], [intento('a', 0, duda)], 1)).toBe('a');
    const tres = [intento('a', 0), intento('a', 1), intento('a', 4, duda)];
    expect(toca([ficha('a')], tres, 6.9)).toBeUndefined();
    expect(toca([ficha('a')], tres, 7)).toBe('a');
  });
  it('un acierto sin confianza declarada, como en un simulacro, cuenta como duda', () => {
    const sin: Intento = { id: 's', actividad: 'a', fecha: new Date(HOY + DIA).toISOString(), acierto: true };
    expect(toca([ficha('a')], [intento('a', 0), sin], 2)).toBe('a');
  });
  it.each([['fallar', { acierto: false }], ['adivinar', { confianza: 'adivine' }]] as const)('%s lo devuelve al principio, aunque no tocara', (_, datos) => {
    const intentos = [intento('a', 0), intento('a', 1), intento('a', 2, datos)];
    expect(toca([ficha('a')], intentos, 2)).toBe('a');
    expect(toca([ficha('a')], [...intentos, intento('a', 2.1)], 3)).toBeUndefined();
    expect(toca([ficha('a')], [...intentos, intento('a', 2.1)], 3.1)).toBe('a');
  });
  it('responder una pregunta mueve todos sus conceptos', () => {
    const fichas = [ficha('a', ['x', 'y']), ficha('b', ['y'])];
    expect(contarPendientes(fichas, [intento('a', 0)], HOY + DIA)).toBe(2);
    expect(contarPendientes(fichas, [intento('b', 0)], HOY + DIA)).toBe(1);
  });
  it('los intentos de actividades que no son preguntas se ignoran', () => {
    expect(contarPendientes([ficha('a')], [intento('reto', 0, { acierto: false })], HOY)).toBe(0);
  });
});

describe('qué pregunta toca', () => {
  it('primero el concepto que lleva más tiempo esperando', () => {
    expect(toca([ficha('a'), ficha('b')], [intento('b', -5), intento('a', -2)])).toBe('b');
    expect(toca([ficha('a'), ficha('b')], [intento('a', -5), intento('b', -2)])).toBe('a');
  });
  it('repasar uno lo manda detrás de los demás', () => {
    expect(toca([ficha('a'), ficha('b')], [intento('a', -20), intento('b', -19), intento('a', -18)])).toBe('b');
  });
  it('una pregunta nueva de otro concepto no se cuela', () => {
    expect(toca([ficha('nueva'), ficha('a')], [intento('a', -5)])).toBe('a');
  });
  it('una pregunta de varios conceptos vuelve por cualquiera de ellos', () => {
    expect(toca([ficha('a', ['x', 'y'])], [intento('a', -5)])).toBe('a');
  });
  it('dentro del concepto: la última fallada, luego una nueva, luego la menos reciente', () => {
    const fichas = [ficha('a', ['c']), ficha('b', ['c']), ficha('d', ['c'])];
    expect(toca(fichas, [intento('a', -9), intento('b', -8, { acierto: false })])).toBe('b');
    expect(toca(fichas, [intento('a', -9), intento('b', -8, { confianza: 'adivine' })])).toBe('b');
    expect(toca(fichas, [intento('b', -9, { acierto: false }), intento('b', -8), intento('a', -7)])).toBe('d');
    expect(toca(fichas, [intento('b', -9), intento('a', -8), intento('d', -7)], 30)).toBe('b');
  });
});

describe('preguntas nuevas', () => {
  const fichas = [ficha('a1', ['a']), ficha('a2', ['a']), ficha('b1', ['b'])];
  it('alterna conceptos: primero los que menos se han practicado', () => {
    expect(siguienteNueva(fichas, [])?.pregunta.id).toBe('a1');
    expect(siguienteNueva(fichas, [intento('a1', 0)])?.pregunta.id).toBe('b1');
    expect(siguienteNueva(fichas, [intento('a1', 0), intento('b1', 0)])?.pregunta.id).toBe('a2');
  });
  it('se acaban cuando todas se han respondido', () => {
    expect(siguienteNueva(fichas, fichas.map((f) => intento(f.pregunta.id, 0)))).toBeUndefined();
  });
  it('cuenta las preguntas respondidas una sola vez', () => {
    expect(contarVistas(fichas, [intento('a1', 0), intento('a1', 1), intento('otra', 0)])).toBe(1);
  });
});

it('reúne las preguntas de las etapas y de los bancos, con el concepto dentro de su ruta', () => {
  const p = ficha('p').pregunta;
  const contenido: Contenido = {
    capitulos: [],
    etapas: [{
      id: 'e', titulo: 'E', resumen: 'r', ruta: 'java', capitulo: 1, requiere: [], escudos: [], pasos: [],
      actividades: [{ ...p, tipo: 'pregunta', titulo: 'P' }, { tipo: 'atlas', id: 'z', titulo: 'Z', conceptos: ['c'], leccion: 'l' }],
    }],
    bancos: [{ id: 'sql', titulo: 'SQL', ruta: 'datos', temas: { t: { titulo: 'Tema' } }, preguntas: [{ ...p, id: 'q', tema: 't' }] }],
    formaciones: [],
  };
  expect(fichasDe(contenido)).toEqual([
    { conceptos: ['java/p'], banco: undefined, tema: undefined, pregunta: { ...p, tipo: 'pregunta', titulo: 'P' } },
    { conceptos: ['datos/p'], banco: 'sql', tema: { titulo: 'Tema' }, pregunta: { ...p, id: 'q', tema: 't' } },
  ]);
});
