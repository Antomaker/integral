import { expect, it } from 'vitest';
import { abreTodo, sinRequisitos } from './acceso';
import type { Contenido, Etapa } from './contenido';

it.each([['1998', true], [' 1998 ', true], ['1999', false], ['', false], ['19980', false]])('el código «%s» abre: %s', (codigo, abre) => {
  expect(abreTodo(codigo)).toBe(abre);
});

it('sin requisitos, las etapas son las mismas y ninguna espera a otra', () => {
  const etapa = (id: string, requiere: string[]): Etapa => ({ escudos: requiere.map((r) => ({ id: r, titulo: r })), id, titulo: id, resumen: 'r', ruta: 'java', capitulo: 1, requiere, pasos: [], actividades: [] });
  const contenido: Contenido = { capitulos: [{ titulo: 'Uno', previsto: {} }], bancos: [], formaciones: [], etapas: [etapa('a', []), etapa('b', ['a'])] };
  expect(sinRequisitos(contenido)).toEqual({ ...contenido, etapas: [etapa('a', []), etapa('b', [])] });
  expect(contenido.etapas[1]?.requiere).toEqual(['a']);
});
