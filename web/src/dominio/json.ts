/** JSON.parse para textos que no controlamos: si está dañado, no hay dato. */
export function leerJsonDudoso(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch {
    // Un texto dañado equivale a no tener dato.
  }
  return undefined;
}
