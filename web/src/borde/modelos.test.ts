import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { z } from 'zod';
import { montarContenido } from '../dominio/contenido';
import { archivos, lecciones } from './archivos';
import { DURACION } from '../dominio/personaje';
import { modeloComun, modeloDeEscudo, modeloDeTorre, modelos } from './modelos';

const Glb = z.object({ nodes: z.array(z.object({ name: z.string() })), animations: z.array(z.object({ name: z.string() })).default([]) });

/** La cabecera de un .glb es JSON: basta con leerla para saber qué trae. */
function cabecera(ruta: string) {
  const bytes = readFileSync(`../contenido/${ruta}`);
  const { nodes, animations } = Glb.parse(JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString()));
  return { nodos: nodes.map((n) => n.name), pasos: animations.map((a) => a.name) };
}
const { etapas, formaciones } = montarContenido(archivos, lecciones);
const conPieza = etapas.flatMap(({ id, pieza }) => (pieza ? [{ id, pieza }] : []));

it('la app conoce los modelos comunes', () => {
  expect(cabecera('ciudad/sol.glb').pasos.toSorted()).toEqual(['amanecer', 'reposo']);
  for (const ruta of ['ciudad/sol.glb', 'ciudad/obra.glb', 'ciudad/parcela.glb', 'ciudad/edificio.glb', 'ciudad/calle.glb']) expect(modelos[ruta]).toBeTruthy();
});
it.each(conPieza)('el modelo de $id trae los pasos y los rótulos de su texto', ({ id, pieza }) => {
  const ruta = `etapas/${id}/pieza.glb`;
  const { nodos, pasos } = cabecera(ruta);
  expect(modelos[ruta]).toBeTruthy();
  expect(pasos.toSorted()).toEqual(['levantar', ...pieza.pasos.map((_, i) => `paso-${i + 1}`), 'reposo'].toSorted());
  expect(nodos).toEqual(expect.arrayContaining(pieza.pasos.flatMap((p) => Object.keys(p.rotulos))));
});
it.each(formaciones.flatMap((f) => f.tramos.map((t) => t.id)))('el escudo de %s se puede construir por partes', (id) => {
  const ruta = `formacion/${id}.glb`;
  const { nodos, pasos } = cabecera(ruta);
  expect(modeloDeEscudo(id)).toBe(modelos[ruta]);
  expect(pasos.toSorted()).toEqual(['levantar', 'reposo']);
  expect(nodos).toEqual(expect.arrayContaining(['piso-1', 'piso-5', 'corona']));
});
it.each(formaciones)('la torre de $titulo tiene una planta por tramo', ({ id, tramos }) => {
  const ruta = `formacion/${id}/torre.glb`;
  const { nodos } = cabecera(ruta);
  expect(modeloDeTorre(id)).toBe(modelos[ruta]);
  expect(nodos.filter((n) => n.startsWith('piso-'))).toHaveLength(tramos.length);
  expect(nodos).toEqual(expect.arrayContaining(['corona', 'andamio', 'boceto']));
});
it('no queda ningún tema de los bancos de tecnología sin enseñar', () => {
  const enseñados = formaciones.flatMap((f) => f.tramos.flatMap((t) => t.temas.map((x) => x.id)));
  const declarados = montarContenido(archivos, lecciones).bancos.filter((b) => ['java', 'sql', 'spring', 'mongodb', 'git', 'algoritmos'].includes(b.id)).flatMap((b) => Object.keys(b.temas));
  expect(declarados.filter((t) => !enseñados.includes(t))).toEqual([]);
});
it('el cartel de la portada trae su invitación', () => {
  const { nodos, pasos } = cabecera('ciudad/cartel.glb');
  expect(pasos.toSorted()).toEqual(['invitar', 'reposo']);
  expect(nodos).toEqual(expect.arrayContaining(['tablero', 'nombre', 'invita']));
  expect(modeloComun('cartel')).toBe(modelos['ciudad/cartel.glb']);
});
it('el constructor trae cada gesto que la web le pide, y nada dura más que su espera', () => {
  const { pasos } = cabecera('ciudad/personaje.glb');
  expect(pasos.toSorted()).toEqual([...Object.keys(DURACION), 'reposo'].toSorted());
  expect(modeloComun('personaje')).toBe(modelos['ciudad/personaje.glb']);
});
