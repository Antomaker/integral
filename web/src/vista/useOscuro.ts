import { useSyncExternalStore } from 'react';

const consulta = () => window.matchMedia('(prefers-color-scheme: dark)');

function suscribir(avisar: () => void): () => void {
  const media = consulta();
  media.addEventListener('change', avisar);
  return () => media.removeEventListener('change', avisar);
}

export const useOscuro = (): boolean => useSyncExternalStore(suscribir, () => consulta().matches);
