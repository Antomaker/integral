import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Plano } from '../borde/escena';

type EstadoDeEscena<E> = { tipo: 'cargando' | 'sin3d' } | { tipo: 'lista'; escena: E };

/** Abre una escena 3D dentro de una caja y la cierra al salir. `abrir` tiene que ser estable: si cambia, se vuelve a abrir. */
export function useEscena<E extends Plano>(abrir: (caja: HTMLElement) => Promise<E>): [RefObject<HTMLDivElement | null>, EstadoDeEscena<E>] {
  const caja = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<EstadoDeEscena<E>>({ tipo: 'cargando' });
  useEffect(() => {
    const salida = new AbortController();
    const recibir = (escena: E) => {
      if (salida.signal.aborted) {
        escena.destruir();
        return;
      }
      salida.signal.addEventListener('abort', () => escena.destruir());
      setEstado({ tipo: 'lista', escena });
    };
    if (caja.current) abrir(caja.current).then(recibir, () => setEstado({ tipo: 'sin3d' }));
    return () => salida.abort();
  }, [abrir]);
  return [caja, estado];
}
