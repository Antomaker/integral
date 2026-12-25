/** Dirección de cada modelo 3D, por su ruta dentro de contenido/. Solo se descarga el que se dibuja. */
const direcciones = import.meta.glob<string>('../../../contenido/**/*.glb', { query: '?url', import: 'default', eager: true });

export const modelos: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(direcciones).map(([ruta, url]) => [ruta.replace(/^.*\/contenido\//, ''), url]),
);

/** Una etapa sin modelo propio levanta el edificio común. */
export const modeloDePieza = (etapa: string): string => modelos[`etapas/${etapa}/pieza.glb`] ?? modeloComun('edificio');

/** Un tramo sin escudo propio enseña el común. */
export const modeloDeEscudo = (tramo: string): string => modelos[`formacion/${tramo}.glb`] ?? String(modelos['formacion/escudo.glb']);

/** La torre de una tecnología crece con sus tramos; sin dibujo propio, el edificio común. */
export const modeloDeTorre = (formacion: string): string => modelos[`formacion/${formacion}/torre.glb`] ?? modeloComun('edificio');

export const modeloComun = (nombre: 'edificio' | 'obra' | 'parcela' | 'calle' | 'sol' | 'personaje' | 'cartel'): string => String(modelos[`ciudad/${nombre}.glb`]);
