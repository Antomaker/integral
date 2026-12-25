import { z } from 'zod';
import { leerEmpleo, type Empleo } from './empleo';
import { anotarQuienLoPide, leerFormaciones, type Formacion } from './formacion';
import { exigirUnicos, leer, leerJson, type Archivos } from './leer';

export const RUTAS = ['java', 'datos', 'spring', 'arquitectura'] as const;
const Ruta = z.enum(RUTAS);
export type Ruta = z.infer<typeof Ruta>;

const texto = z.string().min(1);
const id = z.string().regex(/^[a-z0-9-]+$/);
const conceptos = z.array(texto).min(1);
const comun = { id, titulo: texto, conceptos };
/** Las pistas van de qué pensar a casi el código. Con una sola no hay ese camino. */
const reto = { ...comun, enunciado: z.string(), pistas: z.array(texto).min(2), inicial: z.string() };
const retoDeDatos = { ...reto, comprobacion: z.string(), esperado: z.json() };

const Pregunta = z.object({
  id,
  conceptos,
  enunciado: texto,
  correcta: texto,
  distractores: z.array(texto).min(2),
  explicacion: texto,
  trampa: texto.optional(),
  fuente: texto,
  verificada: z.boolean(),
});
const Actividad = z.discriminatedUnion('tipo', [
  Pregunta.extend({ ...comun, tipo: z.literal('pregunta'), paso: z.int().positive().exactOptional() }),
  z.object({ ...reto, tipo: z.literal('java'), clase: z.string().regex(/^[A-Z][A-Za-z0-9]*$/), pruebas: z.string() }),
  z.object({ ...retoDeDatos, tipo: z.literal('sql') }),
  z.object({ ...retoDeDatos, tipo: z.literal('mongo') }),
  z.object({ ...comun, tipo: z.literal('atlas'), leccion: texto }),
]);
export type Actividad = Exclude<z.infer<typeof Actividad>, { tipo: 'pregunta' }> | (Extract<z.infer<typeof Actividad>, { tipo: 'pregunta' }> & Explicada);
export type Pregunta = z.infer<typeof Pregunta> & Explicada;
export type Reto = Extract<Actividad, { inicial: string }>;

const Ficha = z.object({ titulo: texto, resumen: texto, ruta: Ruta, capitulo: z.int().positive(), requiere: z.array(z.string()), escudos: z.array(z.string()).default([]) });
const PasoDePieza = z.object({ titulo: texto, texto, rotulos: z.record(z.string(), texto) });
/** El paso `numero` reproduce la animación `paso-numero` del modelo; los rótulos van de nombre de nodo a texto. */
export type Animacion = { etapa: string; numero: number; paso: z.infer<typeof PasoDePieza> };
type Explicada = { animacion?: Animacion };
const Pieza = z.object({
  titulo: texto,
  pasos: z.array(PasoDePieza).min(1),
  cede: texto,
  documentacion: z.array(z.object({ titulo: texto, url: z.url() })).min(1),
});
export type Pieza = z.infer<typeof Pieza>;
const PasoLeido = z.discriminatedUnion('tipo', [z.object({ tipo: z.literal('leccion'), id, titulo: texto, roadmap: texto.exactOptional(), lectura: texto }), ...Actividad.options]);
type PasoLeido = z.infer<typeof PasoLeido>;

/** La lección se lee de arriba abajo, y cada paso de la pieza se ve donde se explica. */
export type Trozo = { tipo: 'texto'; texto: string } | { tipo: 'paso'; animacion: Animacion };
export type Leccion = { tipo: 'leccion'; id: string; titulo: string; roadmap?: string; trozos: Trozo[] };
/** Lo que acredita un tramo de la formación, y lo que una etapa puede pedir para abrirse. */
export type Escudo = { id: string; titulo: string };
/** Los pasos son el camino completo; las actividades, los que se resuelven. */
export type Etapa = Omit<z.infer<typeof Ficha>, 'escudos'> & { escudos: Escudo[]; id: string; pasos: (Leccion | Actividad)[]; actividades: Actividad[]; pieza?: Pieza };

const Capitulo = z.object({ titulo: texto, previsto: z.partialRecord(Ruta, texto) });
export type Capitulo = z.infer<typeof Capitulo>;

const PreguntaDeBanco = Pregunta.extend({ tema: texto });
export type PreguntaDeBanco = z.infer<typeof PreguntaDeBanco>;
const Tema = z.object({ titulo: texto, doc: z.url().exactOptional() });
export type Tema = z.infer<typeof Tema>;
const FichaDeBanco = z.object({
  titulo: texto,
  ruta: Ruta,
  simulacro: z.object({ preguntas: z.int().positive(), minutos: z.int().positive() }).exactOptional(),
  temas: z.record(z.string(), Tema),
  preguntas: z.array(PreguntaDeBanco),
});
export type Banco = z.infer<typeof FichaDeBanco> & { id: string };
export type Contenido = { capitulos: Capitulo[]; etapas: Etapa[]; bancos: Banco[]; formaciones: Formacion[]; empleo?: Empleo | undefined };

const EXTENSION = new Map([['java', 'java'], ['sql', 'sql'], ['mongo', 'js']]);

/** Lecciones y retos viven en archivos con su extensión real, para poder editarlos y ejecutarlos. */
function archivosDelPaso(archivos: Archivos, carpeta: string, tipo: string, id: string): object {
  if (tipo === 'leccion') return { lectura: leer(archivos, `${carpeta}/${id}.md`) };
  const extension = EXTENSION.get(tipo);
  if (extension === undefined) return {}; // las preguntas y el atlas no traen código
  const parte = (nombre: string) => leer(archivos, `${carpeta}/${id}.${nombre}`);
  const codigo = { enunciado: parte('enunciado.md'), pistas: parte('pistas.md').split(/^---$/m).map((p) => p.trim()), inicial: parte(`inicial.${extension}`) };
  if (tipo === 'java') return { ...codigo, pruebas: parte('pruebas.java') };
  return { ...codigo, comprobacion: parte(`comprobacion.${extension}`), esperado: JSON.parse(parte('esperado.json')) as unknown };
}

/** Una marca como `{{paso 2}}`, sola en su línea. */
const PASO = /^\{\{paso (\d)\}\}$/m;

const listar = (numeros: readonly number[]) => numeros.join(', ') || 'nada';

function trocear(lectura: string, animaciones: readonly Animacion[]): Trozo[] {
  return lectura.split(PASO).flatMap((parte, i): Trozo[] => { // texto, número, texto, número…
    if (i % 2 === 0) return parte.trim() ? [{ tipo: 'texto', texto: parte.trim() }] : [];
    return animaciones.filter((a) => a.numero === Number(parte)).map((animacion) => ({ tipo: 'paso', animacion }));
  });
}

/** La pieza se cuenta entera y en orden a lo largo de las lecciones de su etapa. */
function exigirPasosDeLaPieza(etapa: string, pasos: readonly PasoLeido[], animaciones: readonly Animacion[]): void {
  const piden = pasos.flatMap((p) => (p.tipo === 'leccion' ? p.lectura.split(PASO).filter((_, i) => i % 2 === 1).map(Number) : []));
  const tiene = animaciones.map((a) => a.numero);
  if (listar(piden) !== listar(tiene)) throw new Error(`${etapa}: las lecciones piden ${listar(piden)} y la pieza tiene ${listar(tiene)}`);
}

function montarPaso(leido: PasoLeido, etapa: string, animaciones: readonly Animacion[]): Leccion | Actividad {
  if (leido.tipo === 'leccion') {
    const { lectura, ...leccion } = leido;
    return { ...leccion, trozos: trocear(lectura, animaciones) };
  }
  if (!('paso' in leido)) return leido;
  const animacion = animaciones[leido.paso - 1];
  if (!animacion) throw new Error(`${leido.id} pide el paso ${leido.paso}, que la pieza de ${etapa} no tiene`);
  return { ...leido, animacion };
}

function leerPasos(archivos: Archivos, carpeta: string): PasoLeido[] {
  const ruta = `${carpeta}/actividades.json`;
  const fichas = leerJson(archivos, ruta, z.array(z.looseObject({ tipo: z.string(), id: z.string() })));
  return fichas.map((ficha) => {
    const leido = PasoLeido.safeParse({ ...ficha, ...archivosDelPaso(archivos, carpeta, ficha.tipo, ficha.id) });
    if (!leido.success) throw new Error(`${ruta} (${ficha.id}): ${z.prettifyError(leido.error)}`);
    return leido.data;
  });
}

function leerEtapa(archivos: Archivos, id: string, escudos: readonly Escudo[]): Etapa {
  const carpeta = `etapas/${id}`;
  const ruta = `${carpeta}/pieza.json`;
  const pieza = ruta in archivos ? leerJson(archivos, ruta, Pieza) : undefined;
  const animaciones = pieza?.pasos.map((paso, i) => ({ etapa: id, numero: i + 1, paso })) ?? [];
  const leidos = leerPasos(archivos, carpeta);
  if (leidos[0]?.tipo !== 'leccion') throw new Error(`${id} tiene que empezar por una lección`);
  exigirUnicos(leidos.map((p) => p.id), id);
  exigirPasosDeLaPieza(id, leidos, animaciones);
  const pasos = leidos.map((p) => montarPaso(p, id, animaciones));
  const { escudos: pide, ...ficha } = leerJson(archivos, `${carpeta}/etapa.json`, Ficha);
  return {
    id,
    ...ficha,
    escudos: pide.map((escudo) => buscarEscudo(escudo, escudos, id)),
    pasos,
    actividades: pasos.filter((p) => p.tipo !== 'leccion'),
    ...(pieza && { pieza }),
  };
}

function buscarEscudo(id: string, escudos: readonly Escudo[], etapa: string): Escudo {
  const escudo = escudos.find((e) => e.id === id);
  if (!escudo) throw new Error(`${etapa} pide el escudo «${id}», que no existe`);
  return escudo;
}

function leerBanco(archivos: Archivos, id: string): Banco {
  const banco = { id, ...leerJson(archivos, `bancos/${id}.json`, FichaDeBanco) };
  const suelta = banco.preguntas.find((p) => banco.temas[p.tema] === undefined);
  if (suelta) throw new Error(`${suelta.id} es del tema «${suelta.tema}», que ${id} no declara`);
  const pide = banco.simulacro?.preguntas ?? 0;
  if (pide > banco.preguntas.length) throw new Error(`El simulacro de ${id} pide ${pide} preguntas y hay ${banco.preguntas.length}`);
  return banco;
}

function exigirRequisitos(etapas: Etapa[]): void {
  const ids = new Set(etapas.map((e) => e.id));
  for (const etapa of etapas) {
    const ausente = etapa.requiere.find((id) => !ids.has(id));
    if (ausente !== undefined) throw new Error(`${etapa.id} requiere «${ausente}», que no existe`);
  }
  let pendientes = etapas;
  for (let antes = Infinity; pendientes.length < antes; ) {
    antes = pendientes.length;
    const enEspera = new Set(pendientes.map((e) => e.id));
    pendientes = pendientes.filter((e) => e.requiere.some((id) => enEspera.has(id)));
  }
  if (pendientes.length > 0) throw new Error(`Hay un círculo de requisitos entre ${pendientes.map((e) => e.id).join(', ')}`);
}

/** Une y valida los archivos de contenido/. Las claves son rutas relativas a esa carpeta. Falla con el archivo culpable. */
export function montarContenido(archivos: Archivos): Contenido {
  const capitulos = leerJson(archivos, 'mapa.json', z.array(Capitulo));
  const idsEn = (forma: RegExp) => Object.keys(archivos).flatMap((ruta) => forma.exec(ruta)?.[1] ?? []);
  const bancos = idsEn(/^bancos\/([^/]+)\.json$/).map((id) => leerBanco(archivos, id));
  const formaciones = leerFormaciones(archivos, bancos);
  const escudos = formaciones.flatMap((f) => f.tramos.map((t) => ({ id: t.id, titulo: `${f.titulo} · ${t.titulo}` })));
  const etapas = idsEn(/^etapas\/([^/]+)\/etapa\.json$/).map((id) => leerEtapa(archivos, id, escudos));
  const actividades = etapas.flatMap((e) => e.actividades);
  const deBanco = bancos.flatMap((b) => b.preguntas);

  exigirRequisitos(etapas);
  exigirUnicos([...actividades, ...deBanco].map((a) => a.id), 'Actividades');
  for (const etapa of etapas) {
    if (etapa.capitulo > capitulos.length) throw new Error(`${etapa.id} está en el capítulo ${etapa.capitulo}, que no existe`);
  }
  for (const p of [...actividades.filter((a) => a.tipo === 'pregunta'), ...deBanco]) {
    exigirUnicos([p.correcta, ...p.distractores], p.id);
  }
  const caminos = anotarQuienLoPide(formaciones, etapas);
  return { capitulos, etapas, bancos, formaciones: caminos, empleo: leerEmpleo(archivos, caminos, etapas) };
}
