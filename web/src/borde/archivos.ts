/** Los archivos de contenido/, sin las soluciones, que solo usan las pruebas del taller, ni el registro de descartes, ni los modelos 3D. */
const crudos = import.meta.glob<string>(['../../../contenido/**/*', '!**/*.solucion.*', '!**/*DESCARTES.md', '!**/*.{glb,mp4,jpg}'], { query: '?raw', import: 'default', eager: true });

export const archivos: Record<string, string> = Object.fromEntries(
  Object.entries(crudos).map(([ruta, texto]) => [ruta.replace(/^.*\/contenido\//, ''), texto]),
);
