import { useEffect, useRef, useState, type RefObject } from 'react';
import { LARGO } from '../dominio/acceso';
import type { Acceso } from './useAcceso';

type Props = Acceso & { hueco: RefObject<HTMLDivElement | null> };

/** El campo va dentro del sol. Se comprueba solo al escribir la última cifra: el teclado numérico del móvil no siempre trae «Intro». */
export function CampoAcceso({ abierto, probar, cerrar, hueco }: Props) {
  const [codigo, setCodigo] = useState('');
  const [fallo, setFallo] = useState(false);
  const anterior = useRef(abierto);
  // Al abrir o cerrar desaparece lo que se estaba usando: el foco pasa a lo que ocupa su sitio.
  useEffect(() => {
    if (anterior.current !== abierto) hueco.current?.querySelector<HTMLElement>('input, button')?.focus();
    anterior.current = abierto;
  }, [abierto, hueco]);

  const escribir = (nuevo: string) => {
    const completo = nuevo.length === LARGO;
    setFallo(completo && !probar(nuevo));
    setCodigo(completo ? '' : nuevo);
  };

  return (
    <>
      <div className="sol" ref={hueco}>
        {abierto
          ? <button type="button" onClick={cerrar} aria-label="Cerrar otra vez las etapas">Cerrar</button>
          : <input type="password" aria-label="Código de acceso" inputMode="numeric" autoComplete="off" maxLength={LARGO} value={codigo} onChange={(e) => escribir(e.target.value)} />}
      </div>
      <p className="aviso-sol" role="status">{mensaje(abierto, fallo)}</p>
    </>
  );
}

function mensaje(abierto: boolean, fallo: boolean): string {
  if (abierto) return 'Todas las etapas están abiertas. Tu progreso no ha cambiado.';
  return fallo ? 'Ese código no abre nada.' : '';
}
