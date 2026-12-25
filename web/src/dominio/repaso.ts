import type { Contenido, Pregunta, Tema } from './contenido';
import type { Intento } from './progreso';

/** Una pregunta con sus conceptos dentro de su ruta: el polimorfismo de Java no es el de MongoDB. */
export type Ficha = { pregunta: Pregunta; conceptos: string[]; banco: string | undefined; tema: Tema | undefined };

const DIA = 86_400_000;
const ESPERA = [0, 1, 3, 7, 14];

/** Escalón y momento en que el concepto vuelve a tocar. */
type Memoria = { escalon: number; vence: number };

export function fichasDe({ etapas, bancos }: Contenido): Ficha[] {
  const enRuta = (ruta: string, conceptos: string[]) => conceptos.map((c) => `${ruta}/${c}`);
  return [
    ...etapas.flatMap((e) => e.actividades.flatMap((a): Ficha[] =>
      a.tipo === 'pregunta' ? [{ pregunta: a, conceptos: enRuta(e.ruta, a.conceptos), banco: undefined, tema: undefined }] : [])),
    ...bancos.flatMap((b) => b.preguntas.map((p) => ({ pregunta: p, conceptos: enRuta(b.ruta, p.conceptos), banco: b.id, tema: b.temas[p.tema] }))),
  ];
}

const sabida = (i: Intento) => i.acierto && i.confianza !== 'adivine';
const dias = (escalon: number) => (ESPERA[escalon] ?? 30) * DIA;

function avanzar(antes: Memoria, intento: Intento): Memoria {
  const ahora = Date.parse(intento.fecha);
  if (!sabida(intento)) return { escalon: 0, vence: ahora };
  if (ahora < antes.vence) return antes; // repetir el mismo día no demuestra que se recuerde
  if (intento.confianza !== 'seguro') return { ...antes, vence: ahora + Math.max(DIA, dias(antes.escalon)) };
  return { escalon: antes.escalon + 1, vence: ahora + dias(antes.escalon + 1) };
}

/** Los intentos llegan en orden de fecha, como los entrega el almacén. */
function recordar(fichas: readonly Ficha[], intentos: readonly Intento[]): Map<string, Memoria> {
  const conceptos = new Map(fichas.map((f) => [f.pregunta.id, f.conceptos]));
  const memoria = new Map<string, Memoria>();
  for (const intento of intentos) {
    for (const concepto of conceptos.get(intento.actividad) ?? []) {
      memoria.set(concepto, avanzar(memoria.get(concepto) ?? { escalon: 0, vence: 0 }, intento));
    }
  }
  return memoria;
}

function pendientes(fichas: readonly Ficha[], intentos: readonly Intento[], ahora: number): string[] {
  return [...recordar(fichas, intentos)]
    .filter(([, { vence }]) => vence <= ahora)
    .toSorted(([, a], [, b]) => a.vence - b.vence)
    .map(([concepto]) => concepto);
}

export function contarPendientes(fichas: readonly Ficha[], intentos: readonly Intento[], ahora: number): number {
  return pendientes(fichas, intentos, ahora).length;
}

/** Del concepto que más espera: la pregunta que fallaste, si no una nueva, si no la que hace más tiempo que no ves. */
export function siguientePendiente(fichas: readonly Ficha[], intentos: readonly Intento[], ahora: number): Ficha | undefined {
  const concepto = pendientes(fichas, intentos, ahora)[0];
  const ultimos = new Map(intentos.map((i, orden) => [i.actividad, { orden, sabida: sabida(i) }]));
  const turno = ({ pregunta }: Ficha) => {
    const ultimo = ultimos.get(pregunta.id);
    if (!ultimo) return -1;
    return ultimo.sabida ? ultimo.orden : -2;
  };
  return fichas.filter((f) => f.conceptos.some((c) => c === concepto)).toSorted((a, b) => turno(a) - turno(b))[0];
}

/** Una pregunta sin responder, del concepto menos practicado: así se alternan. */
export function siguienteNueva(fichas: readonly Ficha[], intentos: readonly Intento[]): Ficha | undefined {
  const vistas = new Set(intentos.map((i) => i.actividad));
  const practicados = fichas.filter((f) => vistas.has(f.pregunta.id)).flatMap((f) => f.conceptos);
  const veces = (f: Ficha) => practicados.filter((c) => f.conceptos.includes(c)).length;
  return fichas.filter((f) => !vistas.has(f.pregunta.id)).toSorted((a, b) => veces(a) - veces(b))[0];
}

export function contarVistas(fichas: readonly Ficha[], intentos: readonly Intento[]): number {
  const vistas = new Set(intentos.map((i) => i.actividad));
  return fichas.filter((f) => vistas.has(f.pregunta.id)).length;
}
