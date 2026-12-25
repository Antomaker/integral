import type { Contenido } from './contenido';

/** Para revisar sin recorrer la ruta en orden. Está a la vista en el código: no protege nada. */
const CODIGO = '1998';
export const LARGO = CODIGO.length;

export function abreTodo(codigo: string): boolean {
  return codigo.trim() === CODIGO;
}

/** Con el acceso abierto nada espera a nada: ni etapas, ni escudos, ni exámenes. Lo hecho no cambia. */
export function sinRequisitos(contenido: Contenido): Contenido {
  return {
    ...contenido,
    etapas: contenido.etapas.map((etapa) => ({ ...etapa, requiere: [], escudos: [] })),
    formaciones: contenido.formaciones.map((f) => ({ ...f, tramos: f.tramos.map((tramo) => ({ ...tramo, libre: true })) })),
  };
}
