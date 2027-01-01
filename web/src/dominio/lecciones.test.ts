import { describe, expect, it } from 'vitest';
import type { Animacion } from './contenido';
import { montarContenido } from './contenido';
import { revisarLecciones, trocear } from './lecciones';

const pieza = {
  titulo: 'P', cede: 'c', documentacion: [{ titulo: 'd', url: 'https://dev.java/' }],
  pasos: [{ titulo: 't', texto: 'x', rotulos: {} }, { titulo: 'u', texto: 'y', rotulos: {} }],
};
const animacion = (numero: number): Animacion => ({ etapa: 'e', numero, paso: { titulo: `${numero}`, texto: 'x', rotulos: {} } });

describe('trocear', () => {
  it('intercala los pasos donde dice el texto', () => {
    expect(trocear('# uno\r\n\r\n{{paso 1}}\r\n{{paso 2}}\r\n\r\n# dos\r\n', [animacion(1), animacion(2)])).toEqual([
      { tipo: 'texto', texto: '# uno' }, { tipo: 'paso', animacion: animacion(1) }, { tipo: 'paso', animacion: animacion(2) }, { tipo: 'texto', texto: '# dos' },
    ]);
  });
  it.each(['Usa {{paso 1}} así', 'Mira {{paso 1}}', '{{paso 1}} es el primero'])('la marca dentro de una frase es texto: %s', (frase) => {
    expect(trocear(`${frase}\n{{paso 1}}`, [animacion(1)]).map((t) => t.tipo)).toEqual(['texto', 'paso']);
  });
});

describe('revisarLecciones', () => {
  const pregunta = { id: 'p', tema: 'clases', conceptos: ['c'], enunciado: '¿?', correcta: 'sí', distractores: ['no', 'quizá'], explicacion: 'x', fuente: 'f', verificada: true };
  const archivos = {
    'mapa.json': '[{"titulo":"Uno","previsto":{}}]',
    'bancos/java.json': JSON.stringify({ titulo: 'B', ruta: 'java', temas: { clases: { titulo: 'C' } }, preguntas: [pregunta] }),
    'formacion.json': JSON.stringify([{ id: 'java', titulo: 'J', grupo: 'g', resumen: 'r', bancos: ['java'], tramos: [{ id: 'java-uno', titulo: 'U', resumen: 'r', temas: ['clases'] }] }]),
    'formacion/java/clases.md': 'Lee esto',
    'etapas/e/etapa.json': JSON.stringify({ titulo: 'E', resumen: 'r', ruta: 'java', capitulo: 1, requiere: [] }),
    'etapas/e/actividades.json': JSON.stringify([{ tipo: 'leccion', id: 'leccion', titulo: 'L' }, { ...pregunta, id: 'q', tipo: 'pregunta', titulo: 'Q' }, { tipo: 'leccion', id: 'otra', titulo: 'O' }]),
    'etapas/e/leccion.md': 'a\n{{paso 1}}', 'etapas/e/otra.md': 'b\n{{paso 2}}',
    'etapas/e/pieza.json': JSON.stringify(pieza),
  };
  const revisar = (cambios: Record<string, string>) => () => revisarLecciones(montarContenido({ ...archivos, ...cambios }), { ...archivos, ...cambios });

  it('acepta los pasos repartidos, en orden, entre las lecciones de la etapa', () => {
    expect(revisar({})).not.toThrow();
  });
  it.each([
    ['# sin pasos', 'e: las lecciones piden nada y la pieza tiene 1, 2'], ['{{paso 1}}', 'e: las lecciones piden 1 y la pieza tiene 1, 2'],
    ['{{paso 2}}\n{{paso 1}}', 'e: las lecciones piden 2, 1 y la pieza tiene 1, 2'], ['{{paso 1}}\n{{paso 2}}\n{{paso 3}}', 'e: las lecciones piden 1, 2, 3 y la pieza tiene 1, 2'],
  ])('«%s»: faltan, sobran o no van en orden', (leccion, motivo) => {
    expect(revisar({ 'etapas/e/leccion.md': leccion, 'etapas/e/otra.md': 'b' })).toThrow(motivo);
  });
  it('sin pieza, una lección no puede pedir pasos', () => {
    const sinPieza = Object.fromEntries(Object.entries({ ...archivos, 'etapas/e/otra.md': 'b' }).filter(([ruta]) => ruta !== 'etapas/e/pieza.json'));
    expect(() => revisarLecciones(montarContenido(sinPieza), sinPieza)).toThrow('e: las lecciones piden 1 y la pieza tiene nada');
  });
  it.each(['formacion/java/clases.md', 'etapas/e/otra.md'])('%s no puede estar vacía', (archivo) => {
    expect(revisar({ [archivo]: ' \n ' })).toThrow(`${archivo} está vacío`);
  });
});
