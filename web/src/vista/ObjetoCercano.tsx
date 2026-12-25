import { useCallback, useEffect, useRef, useState } from 'react';
import { useCerca } from './useCerca';
import { useEscena } from './useEscena';

type Props = { modelo: string; titulo: string; etiqueta: string; href: string; avance: number };

/** Un edificio o un escudo al lado del camino. Mide el progreso: `avance`, de 0 a 1, dice cuánto hay construido. Solo se dibuja mientras se ve. */
export function ObjetoCercano({ modelo, titulo, etiqueta, href, avance }: Props) {
  const sitio = useRef<HTMLAnchorElement>(null);
  const cerca = useCerca(sitio);
  const [levantado, setLevantado] = useState(false);
  const alLevantar = useCallback(() => setLevantado(true), []);

  return (
    <a className="lado" ref={sitio} href={href} aria-label={etiqueta}>
      {cerca && <Dibujo {...{ modelo, avance, alLevantar }} clip={levantado ? 'reposo' : 'levantar'} />}
      <small>{titulo} · {Math.floor(avance * 100)} %</small>
    </a>
  );
}

function Dibujo({ modelo, avance, clip, alLevantar }: { modelo: string; avance: number; clip: string; alLevantar: () => void }) {
  const primero = useRef(clip); // al levantarlo cambia `clip`, pero la construcción que está en marcha sigue
  const abrir = useCallback(async (caja: HTMLElement) => (await import('../borde/escena')).abrirMaqueta(caja, modelo), [modelo]);
  const [caja, estado] = useEscena(abrir);
  useEffect(() => {
    if (estado.tipo !== 'lista') return;
    estado.escena.construir(avance);
    estado.escena.mostrar(primero.current, {});
    alLevantar();
  }, [estado, avance, alLevantar]);
  return <div className="objeto" ref={caja} aria-hidden />;
}
