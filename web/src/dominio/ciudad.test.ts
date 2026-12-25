import { describe, expect, it } from 'vitest';
import type { Contenido, Etapa } from './contenido';
import { ciudadDe, solaresDe } from './ciudad';
import type { Formacion, Tramo } from './formacion';

const pieza = { titulo: 'La máquina', pasos: [], cede: 'c', documentacion: [] };
const etapa = (id: string, datos: Partial<Etapa> = {}): Etapa => ({
  id, titulo: id.toUpperCase(), resumen: 'r', ruta: 'java', capitulo: 1, requiere: [], escudos: [], pasos: [],
  actividades: [{ tipo: 'atlas', id: `${id}-1`, titulo: 'a', conceptos: ['c'], leccion: 'x' }], ...datos,
});
const contenido: Contenido = {
  bancos: [],
  formaciones: [],
  capitulos: [{ titulo: 'Uno', previsto: { spring: 'La entidad' } }, { titulo: 'Dos', previsto: {} }, { titulo: 'Tres', previsto: { datos: 'Índices' } }],
  etapas: [
    etapa('datos', { ruta: 'datos', requiere: ['java'] }), etapa('java', { pieza }), etapa('java2'),
    etapa('tarde', { ruta: 'arquitectura', capitulo: 2, requiere: ['datos'] }),
  ],
};
const estados = (hechas: string[]) => solaresDe(contenido, new Set(hechas)).map((s) => [s.id, s.estado, s.capitulo]);

describe('solares de la ciudad', () => {
  it('van por capítulos y, dentro de cada uno, en el orden de las rutas', () => {
    expect(estados([])).toEqual([['java', 'obra', 0], ['java2', 'obra', 0], ['datos', 'parcela', 0], ['spring-1', 'parcela', 0], ['tarde', 'parcela', 1], ['datos-3', 'parcela', 2]]);
  });
  it('terminar una etapa levanta su pieza y abre la obra de la siguiente', () => {
    expect(estados(['java-1']).slice(0, 5)).toEqual([
      ['java', 'levantada', 0], ['java2', 'obra', 0], ['datos', 'obra', 0], ['spring-1', 'parcela', 0], ['tarde', 'parcela', 1],
    ]);
  });
  it('lleva el nombre de su pieza, o el de la etapa si no tiene', () => {
    expect(solaresDe(contenido, new Set()).map((s) => s.titulo)).toEqual(['La máquina', 'JAVA2', 'DATOS', 'La entidad', 'TARDE', 'Índices']);
  });
  it('solo lo escrito trae etapa y, si está cerrada, dice qué falta', () => {
    const solares = solaresDe(contenido, new Set());
    expect(solares.map((s) => s.etapa?.id)).toEqual(['java', 'java2', 'datos', undefined, 'tarde', undefined]);
    expect(solares.map((s) => s.faltan.map((e) => e.id))).toEqual([[], [], ['java'], [], ['datos'], []]);
    expect(solares.map((s) => s.escudos)).toEqual([[], [], [], [], [], []]);
  });
});

const tema = (id: string) => ({ id, titulo: id, lectura: 'l', preguntas: [1, 2].map((n) => ({ id: `${id}-${n}`, tema: id, conceptos: ['c'], enunciado: 'e', correcta: 'c', distractores: ['a'], explicacion: 'x', fuente: 'f', verificada: true })) });
const tramo = (id: string): Tramo => ({ id, titulo: id.toUpperCase(), resumen: 'r', temas: [tema(`t-${id}`)], pedidoPor: [], libre: false });
const formacion = (id: string, grupo: string, tramos: string[]): Formacion => ({ id, titulo: id, grupo, resumen: 'r', tramos: tramos.map(tramo) });
const conTorres: Contenido = { ...contenido, formaciones: [formacion('java', 'Backend', ['clases', 'listas']), formacion('react', 'Frontend', ['pantallas']), formacion('spring', 'Backend', ['web'])] };
const TODAS = ['spring', 'react', 'java'];

describe('la ciudad se construye con lo que se aprende', () => {
  it('cada tecnología es una torre con una planta por tramo, y las de un grupo van seguidas', () => {
    const { torres } = ciudadDe(conTorres, new Set(), TODAS);
    expect(torres.map((t) => [t.id, t.columna, t.fila, t.plantas.length])).toEqual([['java', 0, 1, 2], ['spring', 1, 1, 1], ['react', 2, 1, 1]]);
  });
  it('la quinta tecnología abre otra calle, más cerca', () => {
    const ids = ['a', 'b', 'c', 'd', 'e'];
    const { torres } = ciudadDe({ ...conTorres, formaciones: ids.map((id) => formacion(id, 'g', ['uno'])) }, new Set(), ids);
    expect(torres.map((t) => [t.columna, t.fila])).toEqual([[0, 1], [1, 1], [2, 1], [3, 1], [0, 2]]);
  });
  it('un tramo sin tocar no se ve; practicarlo monta el andamio y ganar su escudo deja la planta', () => {
    const java = (hechas: string[]) => { const t = ciudadDe(conTorres, new Set(hechas), TODAS).torres[0]; return [t?.plantas.map((p) => p.estado), t?.levantadas, t?.enObra]; };
    expect(java([])).toEqual([['pendiente', 'pendiente'], 0, false]);
    expect(java(['t-listas-1'])).toEqual([['pendiente', 'practicando'], 0, true]);
    expect(java(['escudo-listas', 't-clases-1'])).toEqual([['practicando', 'dominada'], 1, true]);
    expect(java(['escudo-listas', 'escudo-clases'])).toEqual([['dominada', 'dominada'], 2, false]);
  });
  it('de la tienda solo se ven los edificios abiertos, al fondo y en calles de cuatro', () => {
    const tienda = (hechas: string[]) => ciudadDe(conTorres, new Set(hechas), TODAS).tienda.map((s) => [s.id, s.estado, s.columna, s.fila]);
    expect(tienda([])).toEqual([['java', 'obra', 0, 0], ['java2', 'obra', 1, 0]]);
    expect(tienda(['java-1', 'datos-1'])).toEqual([['java', 'levantada', 0, 0], ['java2', 'obra', 1, 0], ['datos', 'levantada', 2, 0], ['tarde', 'obra', 3, 0]]);
  });
  it('solo tiene lo que se ha elegido estudiar, y un solar libre para lo siguiente', () => {
    const sinTienda = { ...conTorres, etapas: [] };
    const ciudad = (elegidas: string[], hechas: string[] = []) => { const { torres, libre } = ciudadDe(sinTienda, new Set(hechas), elegidas); return [torres.map((t) => t.id), libre]; };
    expect(ciudad([])).toEqual([[], { columna: 0, fila: 0 }]);
    expect(ciudad(['react'])).toEqual([['react'], { columna: 1, fila: 0 }]);
    expect(ciudad(['react'], ['t-web-1'])).toEqual([['spring', 'react'], { columna: 2, fila: 0 }]);
    expect(ciudad(TODAS)).toEqual([['java', 'spring', 'react'], undefined]);
    expect(ciudadDe(conTorres, new Set(), ['react']).libre).toEqual({ columna: 1, fila: 1 });
  });
});
