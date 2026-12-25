import { describe, expect, it } from 'vitest';
import { montarContenido, type Etapa } from './contenido';

const pregunta = {
  tipo: 'pregunta', id: 'p1', titulo: 'P', conceptos: ['c'], enunciado: '¿?', correcta: 'sí',
  distractores: ['no', 'quizá'], explicacion: 'porque sí', fuente: 'f', verificada: true,
};
const apertura = { tipo: 'leccion', id: 'leccion', titulo: 'Abre' };
const base = (cambios: { etapa?: object; actividades?: object[]; mas?: Record<string, string> } = {}) => ({
  'mapa.json': JSON.stringify([{ titulo: 'Uno', previsto: {} }]),
  'etapas/e1/etapa.json': JSON.stringify({ titulo: 'E', resumen: 'r', ruta: 'java', capitulo: 1, requiere: [], ...cambios.etapa }),
  'etapas/e1/leccion.md': '# hola',
  'etapas/e1/actividades.json': JSON.stringify([apertura, ...(cambios.actividades ?? [pregunta])]),
  ...cambios.mas,
});

const pieza = {
  titulo: 'P', cede: 'c', documentacion: [{ titulo: 'd', url: 'https://dev.java/' }],
  pasos: [{ titulo: 't', texto: 'x', rotulos: { 'r-a': 'A' } }, { titulo: 'u', texto: 'y', rotulos: {} }],
};
const ficha = { titulo: 'R', conceptos: ['c'] };
const codigo = (extension: string) => ({
  'etapas/e1/r.enunciado.md': 'e', 'etapas/e1/r.pistas.md': 'a\n---\nb', 'etapas/e1/r.esperado.json': '[]',
  ...Object.fromEntries(['inicial', 'pruebas', 'comprobacion'].map((parte) => [`etapas/e1/r.${parte}.${extension}`, 'x'])),
});

describe('montarContenido', () => {
  it('solo toma por etapa lo que está en su sitio', () => {
    const mas = { 'viejo/etapas/e9/etapa.json': '{', 'etapas/e1/etapa.json.bak': '{' };
    expect(montarContenido(base({ mas })).etapas).toHaveLength(1);
  });

  it('une la etapa, su lección y sus actividades', () => {
    const { etapas, capitulos } = montarContenido(base());
    expect(capitulos).toEqual([{ titulo: 'Uno', previsto: {} }]);
    expect(etapas).toEqual([expect.objectContaining({ id: 'e1', pasos: [{ ...apertura, trozos: [{ tipo: 'texto', texto: '# hola' }] }, pregunta], actividades: [pregunta] })]);
  });

  it('la pieza de la fábrica es opcional, y se valida', () => {
    const con = (p: object) => montarContenido(base({ mas: { 'etapas/e1/pieza.json': JSON.stringify(p), 'etapas/e1/leccion.md': '{{paso 1}}\n{{paso 2}}' } })).etapas[0]?.pieza;
    expect(montarContenido(base()).etapas[0]).not.toHaveProperty('pieza');
    expect(con(pieza)).toEqual(pieza);
    expect(() => con({ ...pieza, cede: '' })).toThrow(/etapas\/e1\/pieza\.json.*cede/s);
    expect(() => con({ ...pieza, pasos: [] })).toThrow(/pasos/);
    expect(() => con({ ...pieza, documentacion: [] })).toThrow(/documentacion/);
  });

  describe('la animación acompaña al aprendizaje', () => {
    const montar = (leccion: string, actividades = [pregunta]) => montarContenido(base({
      actividades, mas: { 'etapas/e1/leccion.md': leccion, 'etapas/e1/pieza.json': JSON.stringify(pieza) },
    })).etapas[0];
    const trozosDe = (etapa: Etapa | undefined) => etapa?.pasos.flatMap((p) => (p.tipo === 'leccion' ? p.trozos : [])) ?? [];
    const animacion = (numero: number) => ({ etapa: 'e1', numero, paso: pieza.pasos[numero - 1] });

    it('la lección intercala los pasos de su pieza donde dice el texto', () => {
      expect(trozosDe(montar('# uno\r\n\r\n{{paso 1}}\r\n{{paso 2}}\r\n\r\n# dos\r\n'))).toEqual([
        { tipo: 'texto', texto: '# uno' }, { tipo: 'paso', animacion: animacion(1) }, { tipo: 'paso', animacion: animacion(2) }, { tipo: 'texto', texto: '# dos' },
      ]);
    });

    it.each([['# sin pasos', /^e1: .*piden nada y la pieza tiene 1, 2$/], ['{{paso 1}}', /piden 1 y/], ['{{paso 2}}\n{{paso 1}}', /piden 2, 1 y/], ['{{paso 1}}\n{{paso 2}}\n{{paso 3}}', /piden 1, 2, 3 y/]])('«%s» no abre: faltan, sobran o no van en orden', (leccion, fallo) => {
      expect(() => montar(leccion)).toThrow(fallo);
    });

    it.each(['Usa {{paso 1}} así', 'Mira {{paso 1}}', '{{paso 1}} es el primero'])('la marca dentro de una frase es texto: %s', (frase) => {
      expect(trozosDe(montar(`${frase}\n{{paso 1}}\n{{paso 2}}`)).map((t) => t.tipo)).toEqual(['texto', 'paso', 'paso']);
    });

    it('sin pieza, la lección no puede pedir pasos', () => {
      expect(() => montarContenido(base({ mas: { 'etapas/e1/leccion.md': '{{paso 1}}' } }))).toThrow(/piden 1 y la pieza tiene nada$/);
    });

    it('los pasos se reparten entre las lecciones de la etapa', () => {
      const otra = { tipo: 'leccion', id: 'otra', titulo: 'Otra', roadmap: 'Java · Constructores' };
      const { pasos, actividades } = montarContenido(base({
        actividades: [pregunta, otra],
        mas: { 'etapas/e1/pieza.json': JSON.stringify(pieza), 'etapas/e1/leccion.md': '{{paso 1}}', 'etapas/e1/otra.md': 'sigue\n{{paso 2}}' },
      })).etapas[0] ?? { pasos: [], actividades: [] };
      expect(pasos.map((p) => p.id)).toEqual(['leccion', 'p1', 'otra']);
      expect(pasos[2]).toEqual({ ...otra, trozos: [{ tipo: 'texto', texto: 'sigue' }, { tipo: 'paso', animacion: animacion(2) }] });
      expect(actividades.map((a) => a.id)).toEqual(['p1']);
    });

    it('una pregunta puede enseñar el paso que la explica', () => {
      const leccion = '{{paso 1}}\n{{paso 2}}';
      expect(montar(leccion, [{ ...pregunta, paso: 2 } as typeof pregunta])?.actividades[0]).toMatchObject({ id: 'p1', animacion: animacion(2) });
      expect(montar(leccion)?.actividades[0]).not.toHaveProperty('animacion');
      expect(() => montar(leccion, [{ ...pregunta, paso: 3 } as typeof pregunta])).toThrow(/p1 pide el paso 3, que la pieza de e1 no tiene/);
      expect(() => montarContenido(base({ actividades: [{ ...pregunta, paso: 1 }] }))).toThrow(/p1 pide el paso 1, que la pieza de e1 no tiene/);
    });
  });

  it('toma el código de los retos de sus archivos', () => {
    const { etapas } = montarContenido(base({
      actividades: [
        { tipo: 'java', id: 'rj', titulo: 'J', conceptos: ['c'], clase: 'Producto' },
        { tipo: 'sql', id: 'rs', titulo: 'S', conceptos: ['c'] },
        { tipo: 'mongo', id: 'rm', titulo: 'M', conceptos: ['c'] },
      ],
      mas: {
        'etapas/e1/rj.enunciado.md': 'ej', 'etapas/e1/rj.pistas.md': 'piensa\r\n\r\n---\r\n\r\nmira ---\r\n--- esto\r\n', 'etapas/e1/rj.inicial.java': 'ij', 'etapas/e1/rj.pruebas.java': 'pj',
        'etapas/e1/rs.enunciado.md': 'es', 'etapas/e1/rs.pistas.md': 'a\n---\nb\n---\nc', 'etapas/e1/rs.inicial.sql': 'is', 'etapas/e1/rs.comprobacion.sql': 'cs', 'etapas/e1/rs.esperado.json': '[1]',
        'etapas/e1/rm.enunciado.md': 'em', 'etapas/e1/rm.pistas.md': 'a\n---\nb', 'etapas/e1/rm.inicial.js': 'im', 'etapas/e1/rm.comprobacion.js': 'cm', 'etapas/e1/rm.esperado.json': '[2]',
      },
    }));
    expect(etapas[0]?.actividades).toEqual([
      expect.objectContaining({ tipo: 'java', enunciado: 'ej', pistas: ['piensa', 'mira ---\r\n--- esto'], inicial: 'ij', pruebas: 'pj', clase: 'Producto' }),
      expect.objectContaining({ tipo: 'sql', enunciado: 'es', pistas: ['a', 'b', 'c'], inicial: 'is', comprobacion: 'cs', esperado: [1] }),
      expect.objectContaining({ tipo: 'mongo', enunciado: 'em', inicial: 'im', comprobacion: 'cm', esperado: [2] }),
    ]);
  });

  it.each([
    ['una actividad sin conceptos', { actividades: [{ ...pregunta, conceptos: [] }] }, /\(p1\).*conceptos/s],
    ['una pregunta con un solo distractor', { actividades: [{ ...pregunta, distractores: ['no'] }] }, /\(p1\).*distractores/s],
    ['una opción repetida', { actividades: [{ ...pregunta, distractores: ['sí', 'no'] }] }, /repetid/],
    ['un id de actividad repetido', { actividades: [pregunta, pregunta] }, /e1: está repetido «p1»/],
    ['una pregunta sin explicación', { actividades: [{ ...pregunta, explicacion: '' }] }, /etapas\/e1\/actividades\.json/],
    ['un reto de SQL sin conceptos', { actividades: [{ ...ficha, tipo: 'sql', id: 'r', conceptos: undefined }], mas: codigo('sql') }, /\(r\).*conceptos/s],
    ['un reto de MongoDB sin título', { actividades: [{ ...ficha, tipo: 'mongo', id: 'r', titulo: '' }], mas: codigo('js') }, /\(r\).*titulo/s],
    ['una lección del atlas sin nombre', { actividades: [{ ...ficha, tipo: 'atlas', id: 'r' }] }, /\(r\).*leccion/s],
    ['un tipo de actividad desconocido', { actividades: [{ ...ficha, tipo: 'cobol', id: 'r' }] }, /\(r\).*tipo/s],
    ['una clase que empieza en minúscula', { actividades: [{ ...ficha, tipo: 'java', id: 'r', clase: 'miProducto' }], mas: codigo('java') }, /\(r\).*clase/s],
    ['una clase con símbolos', { actividades: [{ ...ficha, tipo: 'java', id: 'r', clase: 'Producto;x' }], mas: codigo('java') }, /\(r\).*clase/s],
    ['una actividad sin id', { actividades: [{ ...ficha, tipo: 'sql' }] }, /actividades\.json.*id/s],
    ['una actividad sin tipo', { actividades: [{ ...ficha, id: 'r' }] }, /actividades\.json: .*tipo/s],
    ['un id con espacios', { actividades: [{ ...pregunta, id: 'a b' }] }, /\(a b\).*id/s],
    ['una etapa sin título', { etapa: { titulo: '' } }, /etapas\/e1\/etapa\.json.*titulo/s],
    ['un requisito que no existe', { etapa: { requiere: ['nada'] } }, /e1.*nada/],
    ['un requisito que se espera a sí mismo', { etapa: { requiere: ['e1'] } }, /círculo.*e1/],
    ['un capítulo que no existe', { etapa: { capitulo: 2 } }, /capítulo 2/],
    ['una etapa que no empieza por una lección', { mas: { 'etapas/e1/actividades.json': JSON.stringify([pregunta, apertura]) } }, /e1.*empezar por una lección/],
    ['una etapa vacía', { mas: { 'etapas/e1/actividades.json': '[]' } }, /e1.*empezar por una lección/],
    ['una lección sin su texto', { actividades: [{ ...apertura, id: 'otra' }] }, /Falta el archivo etapas\/e1\/otra\.md/],
    ['dos lecciones con el mismo id', { actividades: [apertura] }, /e1.*repetido «leccion»/],
    ['un reto con una sola pista', { actividades: [{ ...ficha, tipo: 'sql', id: 'r' }], mas: { ...codigo('sql'), 'etapas/e1/r.pistas.md': 'a' } }, /\(r\).*pistas/s],
    ['un reto con una pista vacía', { actividades: [{ ...ficha, tipo: 'sql', id: 'r' }], mas: { ...codigo('sql'), 'etapas/e1/r.pistas.md': 'a\n---\n \n---\nb' } }, /\(r\).*pistas/s],
    ['un reto sin sus archivos', { actividades: [{ tipo: 'sql', id: 'rs', titulo: 'S', conceptos: ['c'] }] }, /rs\.enunciado\.md/],
  ])('rechaza %s', (_, cambios, error) => {
    expect(() => montarContenido(base(cambios))).toThrow(error);
  });

  it('rechaza el mismo id de actividad en dos etapas', () => {
    const otra = { titulo: 'E2', resumen: 'r', ruta: 'datos', capitulo: 1, requiere: [] };
    const mas = { 'etapas/e2/etapa.json': JSON.stringify(otra), 'etapas/e2/leccion.md': 'x', 'etapas/e2/actividades.json': JSON.stringify([apertura, pregunta]) };
    expect(() => montarContenido(base({ mas }))).toThrow(/^Actividades: está repetido «p1»$/);
  });
  it('rechaza un círculo de requisitos', () => {
    const archivos = base({ etapa: { requiere: ['e2'] } });
    const otra = { titulo: 'E2', resumen: 'r', ruta: 'datos', capitulo: 1, requiere: ['e1'] };
    const mas = { 'etapas/e2/etapa.json': JSON.stringify(otra), 'etapas/e2/leccion.md': 'x', 'etapas/e2/actividades.json': JSON.stringify([apertura, { ...pregunta, id: 'p2' }]) };
    expect(() => montarContenido({ ...archivos, ...mas })).toThrow(/círculo de requisitos entre e1, e2$/);
  });
});
