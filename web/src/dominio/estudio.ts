import { z } from 'zod';
import { estadoDeTramo, type Formacion } from './formacion';

const Guardado = z.array(z.string());

/** Lo elegido, tal como se guardó. Si está estropeado, se empieza sin nada elegido. */
export function leerEstudio(texto: string): string[] {
  try {
    return Guardado.parse(JSON.parse(texto));
  } catch {
    return [];
  }
}

export const alternar = (elegidas: readonly string[], id: string): string[] =>
  elegidas.includes(id) ? elegidas.filter((e) => e !== id) : [...elegidas, id];

export const empezada = ({ tramos }: Formacion, hechas: ReadonlySet<string>) => tramos.some((t) => estadoDeTramo(t, hechas).avance > 0);

/** Lo que se estudia: lo elegido y lo ya empezado, para que nada construido desaparezca. */
export const enEstudio = (formaciones: readonly Formacion[], elegidas: readonly string[], hechas: ReadonlySet<string>): Formacion[] =>
  formaciones.filter((f) => elegidas.includes(f.id) || empezada(f, hechas));
