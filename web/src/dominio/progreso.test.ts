import { describe, expect, it } from 'vitest';
import { estadoDeEtapa, primerPaso, superadas, type Intento } from './progreso';
import type { Actividad, Etapa, Leccion } from './contenido';

const intento = (datos: Partial<Intento>): Intento => ({ id: 'i', actividad: 'a', fecha: '2026-12-10T10:00:00.000Z', acierto: true, ...datos });
const actividad = (id: string): Actividad => ({ tipo: 'atlas', id, titulo: id, conceptos: ['c'], leccion: 'x' });
const leccion = (id: string): Leccion => ({ tipo: 'leccion', id, titulo: id, archivo: `${id}.md`, animaciones: [] });
const etapa = (id: string, actividades: string[], requiere: string[] = []): Etapa => ({
  id, titulo: id.toUpperCase(), resumen: 'r', ruta: 'java', capitulo: 1, requiere, escudos: [],
  pasos: [leccion('leccion'), ...actividades.map(actividad)], actividades: actividades.map(actividad),
});

describe('superadas', () => {
  it('cuenta los aciertos y no los fallos', () => {
    expect([...superadas([intento({ actividad: 'a' }), intento({ actividad: 'b', acierto: false })])]).toEqual(['a']);
  });
  it('un acierto adivinado no cuenta; uno con dudas, sí', () => {
    const intentos = [intento({ actividad: 'a', confianza: 'adivine' }), intento({ actividad: 'b', confianza: 'dude' })];
    expect([...superadas(intentos)]).toEqual(['b']);
  });
  it('repetir una actividad no la cuenta dos veces', () => {
    expect([...superadas([intento({}), intento({ id: 'j' })])]).toEqual(['a']);
  });
  it('fallar después no quita lo conseguido', () => {
    expect(superadas([intento({}), intento({ id: 'j', acierto: false })]).has('a')).toBe(true);
  });
});

describe('estadoDeEtapa', () => {
  const uno = etapa('uno', ['a', 'b']);
  const dos = etapa('dos', ['c'], ['uno']);
  it('bloquea y dice qué falta', () => {
    expect(estadoDeEtapa(dos, [uno, dos], new Set(['a']))).toEqual({ tipo: 'bloqueada', faltan: [uno], escudos: [] });
  });
  it('pide los escudos que aún no se han ganado', () => {
    const escudos = [{ id: 'x', titulo: 'X' }, { id: 'y', titulo: 'Y' }];
    expect(estadoDeEtapa({ ...uno, escudos }, [uno], new Set(['escudo-x']))).toEqual({ tipo: 'bloqueada', faltan: [], escudos: [escudos[1]] });
    expect(estadoDeEtapa({ ...uno, escudos }, [uno], new Set(['escudo-x', 'escudo-y']))).toEqual({ tipo: 'abierta', hechas: 0 });
  });
  it('lo que ya estaba completo no se vuelve a cerrar', () => {
    expect(estadoDeEtapa({ ...dos, escudos: [{ id: 'x', titulo: 'X' }] }, [uno, dos], new Set(['c']))).toEqual({ tipo: 'completa' });
  });
  it('abre al completar lo requerido', () => {
    expect(estadoDeEtapa(dos, [uno, dos], new Set(['a', 'b']))).toEqual({ tipo: 'abierta', hechas: 0 });
  });
  it('cuenta lo hecho y reconoce lo completo', () => {
    expect(estadoDeEtapa(uno, [uno, dos], new Set(['a']))).toEqual({ tipo: 'abierta', hechas: 1 });
    expect(estadoDeEtapa(uno, [uno, dos], new Set(['a', 'b']))).toEqual({ tipo: 'completa' });
  });
});

describe('primerPaso', () => {
  const uno = etapa('uno', ['a', 'b']);
  it('empieza por la lección y sigue por lo pendiente', () => {
    expect(primerPaso(uno, new Set())).toBe('leccion');
    expect(primerPaso(uno, new Set(['a']))).toBe('b');
    expect(primerPaso(uno, new Set(['a', 'b']))).toBe('leccion');
  });
  it('si a lo pendiente lo preparan lecciones, vuelve a la primera de ellas', () => {
    const larga = { ...uno, pasos: [leccion('leccion'), actividad('a'), leccion('l1'), leccion('l2'), actividad('b')] };
    expect(primerPaso(larga, new Set(['a']))).toBe('l1');
    expect(primerPaso(larga, new Set(['b']))).toBe('leccion');
    expect(primerPaso({ ...uno, pasos: [] }, new Set())).toBe('leccion');
  });
});
