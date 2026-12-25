import { leerVacantes, type Vacantes } from '../dominio/vacantes';

/** Si Get on Board no contesta, no se sabe: nunca se confunde con que no haya vacantes. */
export type Busqueda = ({ tipo: 'encontradas' } & Vacantes) | { tipo: 'sin-respuesta' };

/** API pública y sin clave. Sus condiciones piden citar la fuente y enlazarla. */
const BUSCADOR = 'https://www.getonbrd.com/api/v0/search/jobs';

export async function buscarVacantes(consulta: string): Promise<Busqueda> {
  const parametros = new URLSearchParams({ query: consulta, per_page: '50', expand: '["company"]' });
  try {
    const respuesta = await fetch(`${BUSCADOR}?${parametros}`);
    if (!respuesta.ok) return { tipo: 'sin-respuesta' };
    return { tipo: 'encontradas', ...leerVacantes(await respuesta.json()) };
  } catch {
    return { tipo: 'sin-respuesta' };
  }
}
