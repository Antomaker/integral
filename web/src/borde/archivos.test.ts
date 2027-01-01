import { expect, it } from 'vitest';
import { montarContenido } from '../dominio/contenido';
import { revisarLecciones } from '../dominio/lecciones';
import { archivos, leerLeccion, lecciones } from './archivos';

it('las lecciones no viajan con la portada: se descargan al abrirlas', async () => {
  expect(lecciones.length).toBeGreaterThan(100);
  expect(lecciones.filter((ruta) => ruta in archivos)).toEqual([]);
  expect(await leerLeccion('formacion/java/clases.md')).toContain('class');
  await expect(leerLeccion('formacion/java/no-existe.md')).rejects.toThrow('Falta el archivo formacion/java/no-existe.md');
});

// La app abre sin haber leído las lecciones, así que un texto vacío o un paso de más se descubre aquí.
it('todas las lecciones tienen texto y cuentan los pasos de su pieza, en orden', async () => {
  const textos = await Promise.all(lecciones.map(async (ruta) => [ruta, await leerLeccion(ruta)] as const));
  expect(() => revisarLecciones(montarContenido(archivos, lecciones), Object.fromEntries(textos))).not.toThrow();
});
