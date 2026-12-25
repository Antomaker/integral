import { useEffect, useRef, useState, type ReactNode } from 'react';
import { direccion } from '../dominio/direccion';
import type { Ficha } from '../dominio/repaso';
import type { Registrar } from './VistaEtapa';
import { VistaPregunta } from './VistaPregunta';

export type Volver = { href: string; texto: string };
type Props = { titulo: string; volver?: Volver; marcador?: string; alAcabar: ReactNode; elegir: () => Ficha | undefined; registrar: Registrar };

const AL_REPASO: Volver = { href: direccion({ tipo: 'repaso' }), texto: 'Repaso' };

/** Preguntas una tras otra, hasta que no quede ninguna que elegir. */
export function Sesion({ titulo, volver = AL_REPASO, marcador, alAcabar, elegir, registrar }: Props) {
  const [turno, setTurno] = useState(() => ({ numero: 0, ficha: elegir() }));
  const caja = useRef<HTMLElement>(null);
  useEffect(() => {
    if (turno.numero > 0) caja.current?.focus();
  }, [turno]);

  return (
    <main className="sesion">
      <a href={volver.href}>← {volver.texto}</a>
      <h1>{titulo}</h1>
      {marcador && <p role="status">{marcador}</p>}
      <section key={turno.numero} ref={caja} tabIndex={-1} aria-label={turno.ficha ? 'Pregunta' : 'Fin'}>
        {turno.ficha ? (
          <VistaPregunta pregunta={turno.ficha.pregunta} tema={turno.ficha.tema}
            responder={(acierto, confianza) => registrar(turno.ficha?.pregunta.id ?? '', acierto, confianza)}
            siguiente={() => setTurno({ numero: turno.numero + 1, ficha: elegir() })} />
        ) : <div>{alAcabar}</div>}
      </section>
    </main>
  );
}
