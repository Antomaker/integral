import { z } from 'zod';
import type { Reto } from '../dominio/contenido';

const Veredicto = z.object({ resultado: z.enum(['aprobado', 'fallo', 'no-ejecuta', 'tiempo']), detalle: z.string() });
const Problema = z.object({ detail: z.string() });

/** Si el taller no está, no hay veredicto: nunca se confunde con un fallo de quien aprende. */
export type Respuesta = z.infer<typeof Veredicto> | { resultado: 'sin-taller'; detalle: string };

/** El taller solo escucha en el propio equipo: la demo publicada no puede ejecutar código. */
export const hayTaller = (equipo: string): boolean => ['localhost', '127.0.0.1'].includes(equipo);

function cuerpo(reto: Reto, codigo: string): object {
  return reto.tipo === 'java'
    ? { clase: reto.clase, codigo, pruebas: reto.pruebas }
    : { codigo, comprobacion: reto.comprobacion, esperado: reto.esperado };
}

export async function evaluar(reto: Reto, codigo: string): Promise<Respuesta> {
  try {
    const respuesta = await fetch(`/taller/${reto.tipo}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo(reto, codigo)),
    });
    const datos: unknown = await respuesta.json().catch(() => undefined);
    if (respuesta.ok) return Veredicto.parse(datos);
    return { resultado: 'sin-taller', detalle: Problema.safeParse(datos).data?.detail ?? `El taller respondió ${respuesta.status}.` };
  } catch {
    return { resultado: 'sin-taller', detalle: 'No hubo respuesta del taller.' };
  }
}
