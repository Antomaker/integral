import { useState } from 'react';
import { direccion } from '../dominio/direccion';

const CLAVE = 'integral:intro';

/** Si ya se vio la historia, y cómo salir de ella hacia la portada. */
export function useIntro(): { vista: boolean; terminar: () => void } {
  const [vista, setVista] = useState(() => localStorage.getItem(CLAVE) !== null);
  const terminar = () => {
    localStorage.setItem(CLAVE, 'vista');
    setVista(true);
    window.location.hash = direccion({ tipo: 'inicio' });
  };
  return { vista, terminar };
}
