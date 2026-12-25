import { useState } from 'react';

/** El código a medias sobrevive a recargar. Un borrador igual al inicial no se guarda. */
export function useBorrador(reto: string, inicial: string): [string, (codigo: string) => void] {
  const clave = `integral:borrador:${reto}`;
  const [codigo, setCodigo] = useState(() => localStorage.getItem(clave) ?? inicial);
  const cambiar = (nuevo: string) => {
    setCodigo(nuevo);
    if (nuevo === inicial) localStorage.removeItem(clave);
    else localStorage.setItem(clave, nuevo);
  };
  return [codigo, cambiar];
}
