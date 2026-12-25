import { z } from 'zod';
import type { Escudo, Etapa } from './contenido';
import { sello } from './formacion';

export const CONFIANZAS = ['seguro', 'dude', 'adivine'] as const;
export type Confianza = (typeof CONFIANZAS)[number];

/** Lo único que se guarda. Mapa y estado de cada etapa se calculan a partir de los intentos. */
export const Intento = z.object({
  id: z.string().min(1),
  actividad: z.string().min(1),
  fecha: z.iso.datetime(),
  acierto: z.boolean(),
  confianza: z.enum(CONFIANZAS).exactOptional(),
});
export type Intento = z.infer<typeof Intento>;

/** Acertar adivinando no es saber: no supera la actividad. */
export function superadas(intentos: readonly Intento[]): ReadonlySet<string> {
  return new Set(intentos.filter((i) => i.acierto && i.confianza !== 'adivine').map((i) => i.actividad));
}

export type EstadoEtapa = { tipo: 'bloqueada'; faltan: Etapa[]; escudos: Escudo[] } | { tipo: 'abierta'; hechas: number } | { tipo: 'completa' };

export const completa = (etapa: Etapa, hechas: ReadonlySet<string>) => etapa.actividades.every((a) => hechas.has(a.id));

export function estadoDeEtapa(etapa: Etapa, etapas: readonly Etapa[], hechas: ReadonlySet<string>): EstadoEtapa {
  if (completa(etapa, hechas)) return { tipo: 'completa' }; // lo terminado no se vuelve a cerrar aunque luego pida algo más
  const faltan = etapas.filter((e) => etapa.requiere.includes(e.id) && !completa(e, hechas));
  const escudos = etapa.escudos.filter((e) => !hechas.has(sello(e.id)));
  if (faltan.length + escudos.length > 0) return { tipo: 'bloqueada', faltan, escudos };
  return { tipo: 'abierta', hechas: etapa.actividades.filter((a) => hechas.has(a.id)).length };
}

/** Por dónde seguir: lo primero pendiente, empezando por las lecciones que lo preparan. Si no falta nada, desde el principio. */
export function primerPaso({ pasos }: Etapa, hechas: ReadonlySet<string>): string {
  const pendiente = pasos.findIndex((p) => p.tipo !== 'leccion' && !hechas.has(p.id));
  const desde = pasos.slice(0, Math.max(0, pendiente)).findLastIndex((p) => p.tipo !== 'leccion') + 1;
  return pasos[desde]?.id ?? 'leccion';
}
