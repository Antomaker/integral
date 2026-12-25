import { useState } from 'react';
import { alternar, leerEstudio } from '../dominio/estudio';

const CLAVE = 'integral:estudio';

export type Estudio = { elegidas: readonly string[]; alternar: (formacion: string) => void };

/** Las tecnologías que se han elegido para estudiar. */
export function useEstudio(): Estudio {
  const [elegidas, setElegidas] = useState(() => leerEstudio(localStorage.getItem(CLAVE) ?? '[]'));
  const cambiar = (formacion: string) => {
    const nuevas = alternar(elegidas, formacion);
    localStorage.setItem(CLAVE, JSON.stringify(nuevas));
    setElegidas(nuevas);
  };
  return { elegidas, alternar: cambiar };
}
