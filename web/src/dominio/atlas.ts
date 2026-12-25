import { z } from 'zod';
import type { Actividad } from './contenido';
import { leerJsonDudoso } from './json';
import type { Intento } from './progreso';

/** Clave donde el atlas guarda su progreso; comparte origen con la app. */
export const CLAVE_ATLAS = 'atlas-progreso';
const ProgresoAtlas = z.object({ lec: z.record(z.string(), z.unknown()) });

/** Las lecciones terminadas en el atlas, como intentos. El id es fijo: leerlas mil veces deja un solo intento. */
export function intentosDelAtlas(guardado: string | null, actividades: readonly Actividad[], fecha: string): Intento[] {
  // Stryker disable next-line StringLiteral: equivalente, cualquier texto que no sea JSON da «sin progreso»
  const { data } = ProgresoAtlas.safeParse(leerJsonDudoso(guardado ?? ''));
  return actividades
    .filter((a) => a.tipo === 'atlas' && Boolean(data?.lec[a.leccion]))
    .map((a) => ({ id: a.id, actividad: a.id, fecha, acierto: true }));
}
