import { describe, expect, it } from 'vitest';
import { sinRequisitos } from './acceso';
import { montarContenido, type Contenido } from './contenido';
import { aprobado, estadoDeTramo, examenDe, porDondeSeguir, porGrupo, practicaDe, preguntasParaExamen, sello } from './formacion';

const pregunta = (id: string, tema: string) => ({ id, tema, conceptos: ['c'], enunciado: '¿?', correcta: 'sí', distractores: ['no', 'quizá'], explicacion: 'x', fuente: 'f', verificada: false });
const varias = (tema: string, cuantas: number) => Array.from({ length: cuantas }, (_, i) => pregunta(`${tema}${i + 1}`, tema));
const banco = (temas: Record<string, object>, preguntas: object[]) => JSON.stringify({ titulo: 'B', ruta: 'java', temas, preguntas });
const formacion = { id: 'java', titulo: 'Java', grupo: 'Backend', resumen: 'r', bancos: ['java', 'extra'], tramos: [{ id: 'java-uno', titulo: 'Uno', resumen: 'r', temas: ['clases', 'sueltas'] }] };
const archivos = {
  'mapa.json': '[{"titulo":"Cap","previsto":{}}]',
  'bancos/java.json': banco({ clases: { titulo: 'Clases', doc: 'https://dev.java/' } }, varias('clases', 8)),
  'bancos/extra.json': banco({ sueltas: { titulo: 'Sueltas' } }, varias('sueltas', 3)),
  'formacion.json': JSON.stringify([formacion]),
  'formacion/java/clases.md': 'Lee esto', 'formacion/java/sueltas.md': 'Y esto',
  'etapas/e/etapa.json': JSON.stringify({ titulo: 'E', resumen: 'r', ruta: 'java', capitulo: 1, requiere: [], escudos: ['java-uno'] }),
  'etapas/e/leccion.md': 'l', 'etapas/e/actividades.json': '[{"tipo":"leccion","id":"leccion","titulo":"L"}]',
};
const con = (cambios: object) => montarContenido({ ...archivos, 'formacion.json': JSON.stringify([{ ...formacion, ...cambios }]) });
const tramoDe = ({ formaciones }: Contenido) => {
  const tramo = formaciones[0]?.tramos[0];
  if (!tramo) throw new Error('sin tramo');
  return tramo;
};
/** Se monta dentro de cada prueba: lo que corre al cargar el archivo no lo ve la prueba de mutación. */
const uno = () => tramoDe(montarContenido(archivos));
const hechas = (clases: number, sueltas: number, ...mas: string[]) =>
  new Set([...varias('clases', clases), ...varias('sueltas', sueltas)].map((p) => p.id).concat(mas));

describe('montar la formación', () => {
  it('cada tema trae su lección y las preguntas de su banco', () => {
    const tramo = uno();
    expect(tramo.temas.map((t) => [t.id, t.titulo, t.doc, t.lectura, t.preguntas.length])).toEqual([
      ['clases', 'Clases', 'https://dev.java/', 'Lee esto', 8], ['sueltas', 'Sueltas', undefined, 'Y esto', 3],
    ]);
  });
  it('la etapa que pide un escudo sabe cómo se llama', () => {
    expect(montarContenido(archivos).etapas[0]?.escudos).toEqual([{ id: 'java-uno', titulo: 'Java · Uno' }]);
  });
  it('el tramo sabe qué etapas lo piden, también con el acceso abierto', () => {
    const tramo = uno();
    expect(tramo.pedidoPor).toEqual(['E']);
    expect(tramoDe(sinRequisitos(montarContenido(archivos))).pedidoPor).toEqual(['E']);
    expect(tramoDe(montarContenido({ ...archivos, 'etapas/e/etapa.json': archivos['etapas/e/etapa.json'].replace('"java-uno"', '') })).pedidoPor).toEqual([]);
  });
  it('con varias formaciones y tramos, cada tema va a su sitio y cada escudo a quien lo pide', () => {
    const dos = { ...formacion, id: 'otra', bancos: ['extra'], tramos: [{ id: 'otra-dos', titulo: 'Dos', resumen: 'r', temas: ['sueltas'] }] };
    const unaSola = { ...formacion, tramos: [{ ...formacion.tramos[0], temas: ['clases'] }] };
    const extra = banco({ sueltas: { titulo: 'Sueltas' }, mas: { titulo: 'Más' } }, [...varias('sueltas', 3), ...varias('mas', 2)]);
    const { formaciones } = montarContenido({ ...archivos, 'bancos/extra.json': extra, 'formacion.json': JSON.stringify([unaSola, dos]), 'formacion/otra/sueltas.md': 'Otra' });
    expect(formaciones.map((f) => f.tramos.map((t) => [t.id, t.pedidoPor, t.libre, t.temas.map((x) => [x.lectura, x.preguntas.map((p) => p.id).join()])]))).toEqual([
      [['java-uno', ['E'], false, [['Lee esto', varias('clases', 8).map((p) => p.id).join()]]]],
      [['otra-dos', [], false, [['Otra', 'sueltas1,sueltas2,sueltas3']]]],
    ]);
    expect(() => montarContenido({ ...archivos, 'formacion.json': JSON.stringify([unaSola, { ...dos, tramos: [{ ...dos.tramos[0], id: 'java-uno' }] }]), 'formacion/otra/sueltas.md': 'Otra' })).toThrow(/Tramos: está repetido «java-uno»/);
    expect(() => montarContenido({ ...archivos, 'formacion.json': JSON.stringify([{ ...unaSola, bancos: ['extra', 'otro'] }]) })).toThrow('java-uno usa el tema «clases», que no está en extra, otro');
  });
  it.each([
    ['un id con mayúsculas', { id: 'Java' }], ['un id con espacio al final', { id: 'java ' }], ['un id que empieza raro', { id: ' java' }],
    ['un título vacío', { titulo: '' }], ['un tema con mayúsculas', { tramos: [{ ...formacion.tramos[0], temas: ['Clases'] }] }],
  ])('rechaza %s', (_, cambio) => {
    expect(() => con(cambio)).toThrow(/formacion\.json/);
  });
  it('acepta títulos largos, varios bancos y varios temas', () => {
    expect(() => con({ titulo: 'Java de verdad', bancos: ['java', 'extra'] })).not.toThrow();
  });
  it('sin formación escrita, el resto funciona', () => {
    expect(montarContenido({ 'mapa.json': '[]' }).formaciones).toEqual([]);
  });
  it.each([
    ['un tema que ningún banco suyo tiene', () => con({ bancos: ['java'] }), /java-uno usa el tema «sueltas», que no está en java/],
    ['un tramo repetido', () => con({ tramos: [formacion.tramos[0], formacion.tramos[0]] }), /Tramos: está repetido «java-uno»/],
    ['un tema en dos tramos', () => con({ tramos: [formacion.tramos[0], { ...formacion.tramos[0], id: 'otro' }] }), /java: está repetido «clases»/],
    ['una lección sin escribir', () => montarContenido({ ...archivos, 'formacion/java/clases.md': '' }), /formacion\/java\/clases\.md está vacío/],
    ['una lección con solo espacios', () => montarContenido({ ...archivos, 'formacion/java/clases.md': ' \n ' }), /formacion\/java\/clases\.md está vacío/],
    ['una etapa con un escudo que no existe', () => con({ tramos: [{ ...formacion.tramos[0], id: 'otro' }] }), /e pide el escudo «java-uno», que no existe/],
  ])('rechaza %s', (_, montar, motivo) => {
    expect(montar).toThrow(motivo);
  });
});

describe('ganar un escudo', () => {
  it('un tema pide cinco aciertos, o todos si tiene menos', () => {
    const tramo = uno();
    expect(tramo.temas.map((t) => practicaDe(t, hechas(2, 3)))).toEqual([{ aciertos: 2, meta: 5 }, { aciertos: 3, meta: 3 }]);
    expect(tramo.temas.map((t) => practicaDe(t, hechas(8, 0)))).toEqual([{ aciertos: 5, meta: 5 }, { aciertos: 0, meta: 3 }]);
  });
  it('se construye con la práctica, pero solo el examen lo termina', () => {
    const tramo = uno();
    expect(estadoDeTramo(tramo, hechas(0, 0))).toEqual({ tipo: 'practica', avance: 0, faltan: tramo.temas });
    expect(estadoDeTramo(tramo, hechas(5, 0))).toEqual({ tipo: 'practica', avance: 5 / 9, faltan: [tramo.temas[1]] });
    expect(estadoDeTramo(tramo, hechas(5, 3))).toEqual({ tipo: 'listo', avance: 8 / 9 });
    expect(estadoDeTramo(tramo, hechas(0, 0, sello('java-uno')))).toEqual({ tipo: 'ganado', avance: 1 });
  });
  it('con el acceso abierto se puede hacer el examen sin practicar, pero no se regala el escudo', () => {
    expect(estadoDeTramo(tramoDe(sinRequisitos(montarContenido(archivos))), hechas(0, 0))).toEqual({ tipo: 'listo', avance: 0 });
  });
});

describe('el examen', () => {
  it('diez preguntas como mucho, a minuto y medio cada una', () => {
    const tramo = uno();
    expect(examenDe(tramo)).toMatchObject({ id: 'java-uno', titulo: 'Uno', simulacro: { preguntas: 10, minutos: 15 }, temas: { clases: { titulo: 'Clases', doc: 'https://dev.java/' }, sueltas: { titulo: 'Sueltas' } } });
    expect(examenDe({ ...tramo, temas: tramo.temas.slice(1) }).simulacro).toEqual({ preguntas: 3, minutos: 5 });
    expect(examenDe(tramo).preguntas).toHaveLength(11);
  });
  it('salen primero las que no has visto, y las vistas solo completan', () => {
    const tramo = uno();
    const examen = examenDe(tramo);
    const ids = (vistas: ReadonlySet<string>) => preguntasParaExamen(examen, vistas, () => 0).map((p) => p.id);
    expect(ids(new Set())).toHaveLength(11);
    expect(ids(new Set(['clases1']))).not.toContain('clases1');
    const casiTodas = ids(hechas(8, 1));
    expect(casiTodas).toHaveLength(10);
    expect(casiTodas.slice(0, 2)).toEqual(['sueltas2', 'sueltas3']);
    for (const azar of [0, 0.5, 0.99]) {
      const otra = preguntasParaExamen(examen, hechas(8, 1), () => azar).map((p) => p.id);
      expect(new Set(otra).size).toBe(10);
      expect(otra.slice(2)).not.toContain('sueltas2');
    }
  });
  it.each([[8, 10, true], [7, 10, false], [4, 5, true], [3, 4, false]])('%i de %i aprueba: %s', (aciertos, total, pasa) => {
    expect(aprobado({ aciertos, total })).toBe(pasa);
  });
});

describe('la portada', () => {
  const varios = () => {
    const base = montarContenido(archivos).formaciones[0];
    if (!base) throw new Error('sin formación');
    const tramo = uno();
    const otra = (id: string, grupo: string, temas = tramo.temas) => ({ ...base, id, grupo, tramos: [{ ...tramo, id: `${id}-1`, temas }, { ...tramo, id: `${id}-2`, temas }] });
    return [otra('a', 'Backend'), otra('b', 'Frontend', tramo.temas.slice(1)), otra('c', 'Backend', tramo.temas.slice(0, 1))];
  };
  const sigue = (...actividades: string[]) => {
    const lugar = porDondeSeguir(varios(), new Set(actividades));
    return lugar && [lugar.formacion.id, lugar.tramo.id, lugar.empezado];
  };
  it('junta las tecnologías por grupo, en el orden en que salen', () => {
    expect(porGrupo(varios()).map((g) => [g.grupo, g.formaciones.map((f) => f.id)])).toEqual([['Backend', ['a', 'c']], ['Frontend', ['b']]]);
  });
  it('sin nada hecho se empieza por el primer tramo', () => {
    expect(sigue()).toEqual(['a', 'a-1', false]);
  });
  it('se sigue por el tramo más avanzado de los que faltan', () => {
    expect(sigue('sueltas1')).toEqual(['b', 'b-1', true]);
    expect(sigue('sueltas1', sello('b-1'))).toEqual(['b', 'b-2', true]);
  });
  it('con un escudo ganado ya no se está empezando', () => {
    expect(sigue(sello('a-1'))).toEqual(['a', 'a-2', true]);
  });
  it('con todos los escudos no queda por dónde seguir', () => {
    expect(sigue(...['a-1', 'a-2', 'b-1', 'b-2', 'c-1', 'c-2'].map(sello))).toBeUndefined();
  });
});
