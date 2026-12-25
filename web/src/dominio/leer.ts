import { z } from 'zod';

/** Los archivos de contenido/, por su ruta dentro de esa carpeta. */
export type Archivos = Readonly<Record<string, string>>;

export function leer(archivos: Archivos, ruta: string): string {
  const contenido = archivos[ruta];
  if (contenido === undefined) throw new Error(`Falta el archivo ${ruta}`);
  return contenido;
}

export function leerJson<T>(archivos: Archivos, ruta: string, esquema: z.ZodType<T>): T {
  const leido = esquema.safeParse(JSON.parse(leer(archivos, ruta)));
  if (!leido.success) throw new Error(`${ruta}: ${z.prettifyError(leido.error)}`);
  return leido.data;
}

export function exigirUnicos(valores: string[], donde: string): void {
  const repetido = valores.find((valor, i) => valores.indexOf(valor) !== i);
  if (repetido !== undefined) throw new Error(`${donde}: está repetido «${repetido}»`);
}
