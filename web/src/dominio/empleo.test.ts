import { describe, expect, it } from 'vitest';
import type { Actividad, Etapa } from './contenido';
import { estadoDePuesto, leerEmpleo } from './empleo';
import { sello, type Formacion } from './formacion';

const formaciones: Formacion[] = [{ id: 'git', titulo: 'Git', grupo: 'Herramientas', resumen: 'r', tramos: [{ id: 'git-guardar', titulo: 'Guardar versiones', resumen: 'r', temas: [], pedidoPor: [], libre: false }] }];
const actividad = (id: string): Actividad => ({ tipo: 'atlas', id, titulo: id, conceptos: ['c'], leccion: 'x' });
const etapa = (id: string, titulo: string): Etapa => {
  const actividades = [actividad(`${id}-1`), actividad(`${id}-2`)];
  return { id, titulo, resumen: 'r', ruta: 'datos', capitulo: 1, requiere: [], escudos: [], pasos: actividades, actividades };
};
const etapas = [etapa('datos-producto', 'Tabla o documento'), etapa('java-pruebas', 'Cambiar sin miedo')];
const puestoJson = { id: 'backend-java', titulo: 'Backend', resumen: 'Escribes la API.', buscar: ['Backend Java'], consulta: 'Java' };
const pasos = [
  { titulo: 'Git', tecnologias: ['Git'], tramos: ['git-guardar'] },
  { titulo: 'SQL', tecnologias: ['PostgreSQL', 'SQL'], etapas: ['datos-producto'] },
  { titulo: 'Pruebas', tecnologias: ['Pruebas'], si: 'Java', etapas: ['java-pruebas'] },
];
const mercado = (tecnologias: Record<string, number>, ofertas = 10) =>
  ({ fecha: '2026-12-23', fuente: 'Portal', enlace: 'https://ejemplo.com', ofertas: 50, puestos: { 'backend-java': { ofertas, deEntrada: 1, tecnologias } } });
const leer = (tecnologias: Record<string, number>, puestos: object[] = [puestoJson], losPasos: object[] = pasos) =>
  leerEmpleo({ 'puestos.json': JSON.stringify({ pasos: losPasos, puestos }), 'mercado.json': JSON.stringify(mercado(tecnologias)) }, formaciones, etapas);
const primero = (tecnologias: Record<string, number>) => {
  const puesto = leer(tecnologias)?.puestos[0];
  if (!puesto) throw new Error('sin puesto');
  return puesto;
};

describe('los pasos de un puesto', () => {
  it('son los que piden las ofertas, en el orden en que se aprenden', () => {
    const puesto = primero({ SQL: 9, PostgreSQL: 3, Git: 2 });
    expect(puesto.pasos.map((p) => [p.titulo, p.porcentaje])).toEqual([['Git', 20], ['SQL', 90]]);
    expect(puesto).toMatchObject({ ofertas: 10, deEntrada: 1, buscar: ['Backend Java'], consulta: 'Java' });
  });
  it('dejan fuera lo que pide menos de una de cada cinco', () => {
    expect(primero({ SQL: 9, Git: 1 }).pasos.map((p) => p.titulo)).toEqual(['SQL']);
  });
  it('solo valen si el puesto pide también la tecnología con la que se enseñan', () => {
    expect(primero({ Pruebas: 5 })).toMatchObject({ pasos: [], faltan: [{ nombre: 'Pruebas', porcentaje: 50 }] });
    expect(primero({ Pruebas: 5, Java: 8 })).toMatchObject({ pasos: [{ titulo: 'Pruebas' }], faltan: [{ nombre: 'Java', porcentaje: 80 }] });
  });
  it('lo que se pide y no se enseña aquí se dice, de más a menos pedido', () => {
    expect(primero({ AWS: 3, Kafka: 1, SQL: 5, Docker: 7 }).faltan).toEqual([{ nombre: 'Docker', porcentaje: 70 }, { nombre: 'AWS', porcentaje: 30 }]);
  });
});

describe('cómo vas en un puesto', () => {
  const estado = (...hechas: string[]) => estadoDePuesto(primero({ SQL: 9, Git: 5 }), new Set(hechas));
  const deEtapa = ['datos-producto-1', 'datos-producto-2'];

  it('cuenta escudos y etapas, y dice por dónde seguir', () => {
    expect(estado()).toEqual({ hechas: 0, total: 2, siguiente: { tipo: 'tramo', id: 'git-guardar', titulo: 'Git · Guardar versiones', formacion: 'git' } });
    expect(estado(sello('git-guardar'))).toMatchObject({ hechas: 1, total: 2, siguiente: { tipo: 'etapa', id: 'datos-producto', titulo: 'Tabla o documento' } });
    expect(estado(sello('git-guardar'), ...deEtapa.slice(1))).toMatchObject({ hechas: 1 });
  });
  it('al terminar no queda nada por seguir', () => {
    expect(estado(sello('git-guardar'), ...deEtapa)).toEqual({ hechas: 2, total: 2, siguiente: undefined });
  });
});

describe('los archivos', () => {
  it('sin ellos no hay sección de empleo', () => {
    expect(leerEmpleo({}, formaciones, etapas)).toBeUndefined();
  });
  it('un error dice qué falta', () => {
    expect(() => leer({}, [{ ...puestoJson, id: 'panadero' }])).toThrow('mercado.json no tiene ofertas de «panadero»');
    expect(() => leer({}, undefined, [{ titulo: 'X', tecnologias: ['X'], tramos: ['no-existe'] }])).toThrow('puestos.json: no existe «no-existe»');
    expect(() => leer({}, undefined, [{ titulo: 'X', tecnologias: ['X'], etapas: ['tampoco'] }])).toThrow('puestos.json: no existe «tampoco»');
    expect(() => leer({}, undefined, [{ titulo: 'X', tecnologias: ['X'] }])).toThrow('Un paso lleva a algún tramo o etapa');
  });
  it('un recuento o un puesto a medias no entra', () => {
    const conMercado = (cambios: object) => () => leerEmpleo({ 'puestos.json': JSON.stringify({ pasos, puestos: [puestoJson] }), 'mercado.json': JSON.stringify({ ...mercado({ SQL: 5 }), ...cambios }) }, formaciones, etapas);
    expect(conMercado({})).not.toThrow();
    expect(conMercado({ fuente: '' })).toThrow(/mercado\.json/);
    expect(conMercado({ puestos: { 'backend-java': {} } })).toThrow(/mercado\.json/);
    expect(() => leer({}, [{ ...puestoJson, buscar: [] }])).toThrow(/puestos\.json/);
    expect(() => leer({}, undefined, [{ titulo: 'X', tecnologias: [], tramos: ['git-guardar'] }])).toThrow(/puestos\.json/);
  });
});
