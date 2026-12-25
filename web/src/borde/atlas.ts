import { CLAVE_ATLAS, intentosDelAtlas } from '../dominio/atlas';
import type { Actividad } from '../dominio/contenido';
import type { Almacen } from './almacen';

/** Trae lo terminado en el atlas, ahora y cada vez que su marco lo guarde. */
export function seguirAtlas(disco: Storage, almacen: Almacen, actividades: readonly Actividad[]): void {
  const traer = () => {
    const guardados = new Set(almacen.leer().map((i) => i.id));
    const nuevos = intentosDelAtlas(disco.getItem(CLAVE_ATLAS), actividades, new Date().toISOString());
    almacen.guardar(nuevos.filter((i) => !guardados.has(i.id)));
  };
  traer();
  window.addEventListener('storage', (evento) => {
    if (evento.key === CLAVE_ATLAS) traer();
  });
}

/** El atlas comparte origen y deja sus funciones a la vista. Si no ha cargado, no hay lección que abrir. */
export function abrirLeccion(marco: Window | null, leccion: string): void {
  const abrir: unknown = marco && Reflect.get(marco, 'lesOpen');
  if (typeof abrir === 'function') Reflect.apply(abrir, marco, [leccion]);
}
