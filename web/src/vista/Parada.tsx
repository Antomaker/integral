import type { ReactNode } from 'react';
import { trazo } from '../dominio/calzada';

const TRAZO = trazo();

type Props = { numero: number; estado: 'levantada' | 'obra' | 'parcela'; objeto: ReactNode; silueta?: string; children: ReactNode };

/** Una parada del camino: a un lado lo que se aprende y, al otro, el objeto 3D que crece con ello. Sin objeto queda su silueta. */
export function Parada({ numero, estado, objeto, silueta = 'solar', children }: Props) {
  return (
    <li className={`parada ${estado} ${objeto ? 'empezada' : ''} ${numero % 2 === 0 ? 'espejo' : ''}`}>
      <svg className="tramo" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d={TRAZO} />
        <path className="raya" d={TRAZO} />
      </svg>
      <span className="hito" aria-hidden>{numero}</span>
      {objeto ?? <div className={`lado ${silueta}`} aria-hidden />}
      {children}
    </li>
  );
}
