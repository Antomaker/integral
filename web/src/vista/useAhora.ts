import { useSyncExternalStore } from 'react';

/** La hora, redondeada hacia arriba al paso: lo que acaba de vencer ya cuenta, y solo se repinta al cambiar. */
export function useAhora(paso: number): number {
  return useSyncExternalStore(
    (avisar) => {
      const reloj = setInterval(avisar, Math.min(paso, 5000));
      return () => clearInterval(reloj);
    },
    () => Math.ceil(Date.now() / paso) * paso,
  );
}
