/** Los archivos de contenido/, sin las lecciones, que van aparte, ni las soluciones, que solo usan las pruebas del taller, ni los modelos 3D. */
const crudos = import.meta.glob<string>(['../../../contenido/**/*', '!**/*.solucion.*', '!**/*.{md,glb,mp4,jpg}'], { query: '?raw', import: 'default', eager: true });
const encargos = import.meta.glob<string>('../../../contenido/etapas/*/*.{enunciado,pistas}.md', { query: '?raw', import: 'default', eager: true });
const porLeer = import.meta.glob<string>(['../../../contenido/{etapas,formacion}/*/*.md', '!**/*.{enunciado,pistas}.md'], { query: '?raw', import: 'default' });

const porRuta = <T>(modulos: Record<string, T>): Record<string, T> =>
  Object.fromEntries(Object.entries(modulos).map(([ruta, valor]) => [ruta.replace(/^.*\/contenido\//, ''), valor]));

export const archivos: Record<string, string> = porRuta({ ...crudos, ...encargos });

const descargas = porRuta(porLeer);
/** Las rutas de todas las lecciones. */
export const lecciones: readonly string[] = Object.keys(descargas);

export async function leerLeccion(ruta: string): Promise<string> {
  const descargar = descargas[ruta];
  if (!descargar) throw new Error(`Falta el archivo ${ruta}`);
  return descargar();
}
