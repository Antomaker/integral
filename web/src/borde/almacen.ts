import type { Intento } from '../dominio/progreso';
import { leerIntento } from '../dominio/respaldo';

const PREFIJO = 'integral:intento:';

export type Almacen = {
  leer: () => readonly Intento[];
  guardar: (intentos: readonly Intento[]) => void;
  suscribir: (avisar: () => void) => () => void;
};

/**
 * Cada intento ocupa su propia clave: dos pestañas abiertas no se pisan, y guardar dos veces el mismo no duplica nada.
 */
export function crearAlmacen(disco: Storage): Almacen {
  const oyentes = new Set<() => void>();
  let memoria: readonly Intento[] | undefined;

  const cambiar = () => {
    memoria = undefined;
    for (const avisar of oyentes) avisar();
  };
  window.addEventListener('storage', (evento) => {
    if (evento.key === null || evento.key.startsWith(PREFIJO)) cambiar();
  });

  return {
    leer: () =>
      (memoria ??= Object.keys(disco)
        .filter((clave) => clave.startsWith(PREFIJO))
        .flatMap((clave) => leerIntento(disco.getItem(clave) ?? '') ?? [])
        .toSorted((a, b) => a.fecha.localeCompare(b.fecha))),
    guardar: (intentos) => {
      for (const intento of intentos) disco.setItem(PREFIJO + intento.id, JSON.stringify(intento));
      cambiar();
    },
    suscribir: (avisar) => {
      oyentes.add(avisar);
      return () => oyentes.delete(avisar);
    },
  };
}
