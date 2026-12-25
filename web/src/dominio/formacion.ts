import { z } from 'zod';
import { barajar } from './barajar';
import type { Banco, Etapa, PreguntaDeBanco, Tema } from './contenido';
import { exigirUnicos, leer, leerJson, type Archivos } from './leer';

export type TemaDeFormacion = Tema & { id: string; lectura: string; preguntas: PreguntaDeBanco[] };
/**
 * Un tramo del camino da un escudo. `pedidoPor` son los títulos de las etapas de la tienda que lo exigen.
 * `libre` deja hacer el examen sin practicar: solo con el acceso para revisar.
 */
export type Tramo = { id: string; titulo: string; resumen: string; temas: TemaDeFormacion[]; pedidoPor: string[]; libre: boolean };
export type Formacion = { id: string; titulo: string; grupo: string; resumen: string; tramos: Tramo[] };
/** Como queda al leer los archivos: quién pide cada escudo se sabe después, con las etapas. */
export type FormacionLeida = Omit<Formacion, 'tramos'> & { tramos: Omit<Tramo, 'pedidoPor'>[] };
export type Examen = Pick<Banco, 'id' | 'titulo' | 'temas' | 'preguntas'> & { simulacro: { preguntas: number; minutos: number } };

const texto = z.string().min(1);
const id = z.string().regex(/^[a-z0-9-]+$/);
const Ficha = z.object({
  id, titulo: texto, grupo: texto, resumen: texto, bancos: z.array(id).min(1),
  tramos: z.array(z.object({ id, titulo: texto, resumen: texto, temas: z.array(id).min(1) })).min(1),
});

/** Las lecciones son de la formación; las preguntas se toman de los bancos, sin copiarlas. */
export function leerFormaciones(archivos: Archivos, bancos: readonly Banco[]): FormacionLeida[] {
  if (!('formacion.json' in archivos)) return [];
  const formaciones = leerJson(archivos, 'formacion.json', z.array(Ficha)).map(({ bancos: usa, ...ficha }) => {
    exigirUnicos(ficha.tramos.map((t) => t.id), 'Tramos');
    exigirUnicos(ficha.tramos.flatMap((t) => t.temas), ficha.id);
    const suyos = bancos.filter((b) => usa.includes(b.id));
    const montarTema = (tramo: string) => (tema: string): TemaDeFormacion => {
      const encontrado = suyos.flatMap((banco) => { const datos = banco.temas[tema]; return datos ? [{ banco, datos }] : []; })[0];
      if (!encontrado) throw new Error(`${tramo} usa el tema «${tema}», que no está en ${usa.join(', ')}`);
      const ruta = `formacion/${ficha.id}/${tema}.md`;
      const lectura = leer(archivos, ruta);
      if (lectura.trim() === '') throw new Error(`${ruta} está vacío`);
      const { banco, datos } = encontrado;
      return { id: tema, ...datos, lectura, preguntas: banco.preguntas.filter((p) => p.tema === tema) };
    };
    return { ...ficha, tramos: ficha.tramos.map((t) => ({ ...t, temas: t.temas.map(montarTema(t.id)), libre: false })) };
  });
  exigirUnicos(formaciones.flatMap((f) => f.tramos.map((t) => t.id)), 'Tramos');
  return formaciones;
}

export function anotarQuienLoPide(formaciones: readonly FormacionLeida[], etapas: readonly Etapa[]): Formacion[] {
  const piden = (tramo: string) => etapas.filter((e) => e.escudos.some((x) => x.id === tramo)).map((e) => e.titulo);
  return formaciones.map((f) => ({ ...f, tramos: f.tramos.map((t) => ({ ...t, pedidoPor: piden(t.id) })) }));
}

/** Aprobar el examen se guarda como un intento más, con este nombre. Así el escudo viaja en la copia del progreso. */
export const sello = (tramo: string) => `escudo-${tramo}`;

const PRACTICA = 5;

/** Con cinco aciertos basta: el resto de preguntas se reserva para que el examen traiga algo nuevo. */
export function practicaDe({ preguntas }: TemaDeFormacion, hechas: ReadonlySet<string>): { aciertos: number; meta: number } {
  const meta = Math.min(PRACTICA, preguntas.length);
  return { aciertos: Math.min(meta, preguntas.filter((p) => hechas.has(p.id)).length), meta };
}

export type EstadoTramo = { avance: number } & ({ tipo: 'ganado' | 'listo' } | { tipo: 'practica'; faltan: TemaDeFormacion[] });

/** `avance` va de 0 a 1 y solo llega a 1 con el examen aprobado. */
export function estadoDeTramo({ id: tramo, temas, libre }: Tramo, hechas: ReadonlySet<string>): EstadoTramo {
  if (hechas.has(sello(tramo))) return { tipo: 'ganado', avance: 1 };
  const practicas = temas.map((tema) => ({ tema, ...practicaDe(tema, hechas) }));
  const suma = (valores: number[]) => valores.reduce((total, n) => total + n, 0);
  const avance = suma(practicas.map((p) => p.aciertos)) / (suma(practicas.map((p) => p.meta)) + 1);
  const faltan = practicas.filter((p) => p.aciertos < p.meta).map((p) => p.tema);
  return libre || faltan.length === 0 ? { tipo: 'listo', avance } : { tipo: 'practica', avance, faltan };
}

/** El tramo más avanzado de los que aún no tienen escudo; si ninguno se ha empezado, el siguiente en orden. */
export function porDondeSeguir(formaciones: readonly Formacion[], hechas: ReadonlySet<string>): { formacion: Formacion; tramo: Tramo; empezado: boolean } | undefined {
  const todos = formaciones.flatMap((formacion) => formacion.tramos.map((tramo) => ({ formacion, tramo, ...estadoDeTramo(tramo, hechas) })));
  const pendientes = todos.filter((t) => t.tipo !== 'ganado');
  const mejor = pendientes.toSorted((a, b) => b.avance - a.avance)[0];
  return mejor && { formacion: mejor.formacion, tramo: mejor.tramo, empezado: todos.some((t) => t.avance > 0) };
}

export function porGrupo(formaciones: readonly Formacion[]): { grupo: string; formaciones: Formacion[] }[] {
  const grupos = [...new Set(formaciones.map((f) => f.grupo))];
  return grupos.map((grupo) => ({ grupo, formaciones: formaciones.filter((f) => f.grupo === grupo) }));
}

const PREGUNTAS = 10;

export function examenDe({ id: tramo, titulo, temas }: Tramo): Examen {
  const preguntas = temas.flatMap((t) => t.preguntas);
  const cuantas = Math.min(PREGUNTAS, preguntas.length);
  const fichas = temas.map(({ id: tema, titulo: nombre, doc }) => [tema, { titulo: nombre, ...(doc !== undefined && { doc }) }] as const);
  return { id: tramo, titulo, preguntas, temas: Object.fromEntries(fichas), simulacro: { preguntas: cuantas, minutos: Math.ceil(cuantas * 1.5) } };
}

export function preguntasParaExamen({ preguntas, simulacro }: Examen, vistas: ReadonlySet<string>, azar: () => number): PreguntaDeBanco[] {
  const nuevas = preguntas.filter((p) => !vistas.has(p.id));
  const relleno = barajar(preguntas.filter((p) => vistas.has(p.id)), azar);
  return [...nuevas, ...relleno.slice(0, Math.max(0, simulacro.preguntas - nuevas.length))];
}

export const aprobado = ({ aciertos, total }: { aciertos: number; total: number }) => aciertos * 10 >= total * 8;
