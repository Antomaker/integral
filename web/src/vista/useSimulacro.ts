import { useState } from 'react';
import type { Examen } from '../dominio/formacion';
import { leerSimulacro, type Simulacro } from '../dominio/simulacro';

const CLAVE = 'integral:simulacro';

/** El simulacro en curso sobrevive a recargar. Solo hay uno: empezar otro descarta el anterior. */
export function useSimulacro(banco: Examen): [Simulacro | undefined, (nuevo: Simulacro | undefined) => void] {
  const [simulacro, setSimulacro] = useState(() => leerSimulacro(localStorage.getItem(CLAVE), banco));
  const cambiar = (nuevo: Simulacro | undefined) => {
    setSimulacro(nuevo);
    if (nuevo) localStorage.setItem(CLAVE, JSON.stringify(nuevo));
    else localStorage.removeItem(CLAVE);
  };
  return [simulacro, cambiar];
}
