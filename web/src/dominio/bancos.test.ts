import { expect, it } from 'vitest';
import { montarContenido } from './contenido';

const pregunta = { id: 'b1', tema: 't', conceptos: ['c'], enunciado: '¿?', correcta: 'sí', distractores: ['no', 'quizá'], explicacion: 'x', fuente: 'f', verificada: false };
const banco = { titulo: 'Java', ruta: 'java', simulacro: { preguntas: 1, minutos: 5 }, temas: { t: { titulo: 'Tema', doc: 'https://dev.java/' } }, preguntas: [pregunta] };
const con = (cambios: object, mas: Record<string, string> = {}) =>
  montarContenido({ 'mapa.json': '[{"titulo":"Uno","previsto":{}}]', 'bancos/java.json': JSON.stringify({ ...banco, ...cambios }), ...mas });

it('un banco toma su id del archivo', () => {
  expect(con({}).bancos).toEqual([{ id: 'java', ...banco }]);
});
it('solo toma por banco lo que está en su sitio', () => {
  expect(con({}, { 'bancos/java.json.bak': '{', 'viejo/bancos/x.json': '{', 'bancos/a/b.json': '{' }).bancos).toHaveLength(1);
});
it('el simulacro y la documentación son opcionales', () => {
  expect(con({ simulacro: undefined, temas: { t: { titulo: 'Tema' } } }).bancos[0]?.temas).toEqual({ t: { titulo: 'Tema' } });
});
it.each([
  ['un tema sin declarar', { preguntas: [{ ...pregunta, tema: 'otro' }] }, /b1 es del tema «otro», que java no declara/],
  ['una opción repetida', { preguntas: [{ ...pregunta, distractores: ['sí', 'no'] }] }, /b1: está repetido «sí»/],
  ['un id repetido', { preguntas: [pregunta, pregunta] }, /está repetido «b1»/],
  ['un simulacro mayor que el banco', { simulacro: { preguntas: 2, minutos: 5 } }, /El simulacro de java pide 2 preguntas y hay 1/],
  ['documentación que no es una dirección', { temas: { t: { titulo: 'Tema', doc: 'dev.java' } } }, /bancos\/java\.json.*doc/s],
  ['una pregunta sin explicación', { preguntas: [{ ...pregunta, explicacion: '' }] }, /bancos\/java\.json.*explicacion/s],
])('rechaza %s', (_, cambios, motivo) => {
  expect(() => con(cambios)).toThrow(motivo);
});
it('un banco no puede reutilizar el id de una actividad', () => {
  const lectura = { tipo: 'leccion', id: 'leccion', titulo: 'L' };
  const actividad = { tipo: 'atlas', id: 'b1', titulo: 'A', conceptos: ['c'], leccion: 'l' };
  const etapa = { titulo: 'E', resumen: 'r', ruta: 'java', capitulo: 1, requiere: [] };
  expect(() => con({}, { 'etapas/e/etapa.json': JSON.stringify(etapa), 'etapas/e/leccion.md': 'l', 'etapas/e/actividades.json': JSON.stringify([lectura, actividad]) })).toThrow(/está repetido «b1»/);
});
