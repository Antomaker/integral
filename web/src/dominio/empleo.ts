import { z } from 'zod';
import type { Etapa } from './contenido';
import { sello, type Formacion } from './formacion';
import { leerJson, type Archivos } from './leer';
import { completa } from './progreso';

export type Parte = { tipo: 'tramo'; id: string; titulo: string; formacion: string } | { tipo: 'etapa'; id: string; titulo: string; etapa: Etapa };
export type Pedido = { nombre: string; porcentaje: number };
export type PasoDePuesto = { titulo: string; porcentaje: number; partes: Parte[] };
/** `faltan` es lo que piden las ofertas y Integral no enseña todavía. `consulta` es con lo que se buscan vacantes. */
export type Puesto = { id: string; titulo: string; resumen: string; buscar: string[]; consulta: string; ofertas: number; deEntrada: number; pasos: PasoDePuesto[]; faltan: Pedido[] };
export type Empleo = { fecha: string; fuente: string; enlace: string; ofertas: number; puestos: Puesto[] };

const texto = z.string().min(1);
const Paso = z.object({
  titulo: texto,
  tecnologias: z.array(texto).min(1),
  /** El paso enseña su tema con esta tecnología: solo vale para quien también la necesita. */
  si: texto.exactOptional(),
  tramos: z.array(texto).default([]),
  etapas: z.array(texto).default([]),
}).refine((p) => p.tramos.length + p.etapas.length > 0, 'Un paso lleva a algún tramo o etapa');
type Paso = z.infer<typeof Paso>;
const Puestos = z.object({ pasos: z.array(Paso), puestos: z.array(z.object({ id: texto, titulo: texto, resumen: texto, buscar: z.array(texto).min(1), consulta: texto })) });
const Recuento = z.object({ ofertas: z.int().positive(), deEntrada: z.int().nonnegative(), tecnologias: z.record(z.string(), z.int().positive()) });
const Mercado = z.object({ fecha: z.iso.date(), fuente: texto, enlace: z.url(), ofertas: z.int().positive(), puestos: z.record(z.string(), Recuento) });

/** Lo que pide menos de una de cada cinco ofertas no entra en el recorrido. */
const UMBRAL = 20;

/** Las ofertas deciden qué pasos entran; `puestos.json`, en qué orden se aprenden. */
export function leerEmpleo(archivos: Archivos, formaciones: readonly Formacion[], etapas: readonly Etapa[]): Empleo | undefined {
  if (!('puestos.json' in archivos)) return undefined;
  const { pasos, puestos } = leerJson(archivos, 'puestos.json', Puestos);
  const mercado = leerJson(archivos, 'mercado.json', Mercado);
  const partes = partesPorId(formaciones, etapas);
  const montados = pasos.map((paso) => ({ paso, partes: [...paso.tramos, ...paso.etapas].map((id) => exigirParte(partes, id)) }));
  return {
    ...mercado,
    puestos: puestos.map((puesto) => {
      const recuento = mercado.puestos[puesto.id];
      if (!recuento) throw new Error(`mercado.json no tiene ofertas de «${puesto.id}»`);
      const pedidos = pedidosDe(recuento);
      const suyos = montados.filter(({ paso }) => entra(paso, pedidos));
      const cubiertas = new Set(suyos.flatMap(({ paso }) => paso.tecnologias));
      return {
        ...puesto, ofertas: recuento.ofertas, deEntrada: recuento.deEntrada,
        pasos: suyos.map(({ paso, partes: lugares }) => ({ titulo: paso.titulo, porcentaje: maximo(paso, pedidos), partes: lugares })),
        faltan: pedidos.filter((p) => !cubiertas.has(p.nombre)),
      };
    }),
  };
}

function partesPorId(formaciones: readonly Formacion[], etapas: readonly Etapa[]): ReadonlyMap<string, Parte> {
  const tramos = formaciones.flatMap((f) => f.tramos.map((t): Parte => ({ tipo: 'tramo', id: t.id, titulo: `${f.titulo} · ${t.titulo}`, formacion: f.id })));
  const deEtapa = etapas.map((etapa): Parte => ({ tipo: 'etapa', id: etapa.id, titulo: etapa.titulo, etapa }));
  return new Map([...tramos, ...deEtapa].map((parte) => [parte.id, parte]));
}

function exigirParte(partes: ReadonlyMap<string, Parte>, id: string): Parte {
  const parte = partes.get(id);
  if (!parte) throw new Error(`puestos.json: no existe «${id}»`);
  return parte;
}

function pedidosDe({ ofertas, tecnologias }: z.infer<typeof Recuento>): Pedido[] {
  return Object.entries(tecnologias)
    .map(([nombre, veces]) => ({ nombre, porcentaje: Math.round((100 * veces) / ofertas) }))
    .filter((p) => p.porcentaje >= UMBRAL)
    .toSorted((a, b) => b.porcentaje - a.porcentaje);
}

const maximo = ({ tecnologias }: Paso, pedidos: readonly Pedido[]) => Math.max(0, ...pedidos.filter((p) => tecnologias.includes(p.nombre)).map((p) => p.porcentaje));

const entra = (paso: Paso, pedidos: readonly Pedido[]) => maximo(paso, pedidos) > 0 && (paso.si === undefined || pedidos.some((p) => p.nombre === paso.si));

export const parteHecha = (parte: Parte, hechas: ReadonlySet<string>): boolean =>
  parte.tipo === 'tramo' ? hechas.has(sello(parte.id)) : completa(parte.etapa, hechas);

export function estadoDePuesto({ pasos }: Puesto, hechas: ReadonlySet<string>): { hechas: number; total: number; siguiente: Parte | undefined } {
  const partes = pasos.flatMap((p) => p.partes);
  const pendientes = partes.filter((p) => !parteHecha(p, hechas));
  return { hechas: partes.length - pendientes.length, total: partes.length, siguiente: pendientes[0] };
}
