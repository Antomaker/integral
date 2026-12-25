import { useState } from 'react';
import { abreTodo } from '../dominio/acceso';

const CLAVE = 'integral:acceso';

export type Acceso = { abierto: boolean; probar: (codigo: string) => boolean; cerrar: () => void };

/** Se guarda el código, no un «sí»: si un día cambia, los accesos antiguos se cierran solos. */
export function useAcceso(): Acceso {
  const [abierto, setAbierto] = useState(() => abreTodo(localStorage.getItem(CLAVE) ?? ''));
  const probar = (codigo: string) => {
    const vale = abreTodo(codigo);
    if (vale) localStorage.setItem(CLAVE, codigo);
    setAbierto(vale);
    return vale;
  };
  const cerrar = () => {
    localStorage.removeItem(CLAVE);
    setAbierto(false);
  };
  return { abierto, probar, cerrar };
}
