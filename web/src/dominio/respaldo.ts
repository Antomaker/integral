import { z } from 'zod';
import { leerJsonDudoso } from './json';
import { Intento } from './progreso';

const Respaldo = z.object({ app: z.literal('integral'), version: z.literal(1), intentos: z.array(Intento) });

export function exportar(intentos: readonly Intento[]): string {
  return JSON.stringify({ app: 'integral', version: 1, intentos }, null, 2);
}

export function importar(texto: string): { ok: true; intentos: Intento[] } | { ok: false } {
  const leido = Respaldo.safeParse(leerJsonDudoso(texto));
  return leido.success ? { ok: true, intentos: leido.data.intentos } : { ok: false };
}

export function leerIntento(guardado: string): Intento | undefined {
  return Intento.safeParse(leerJsonDudoso(guardado)).data;
}
