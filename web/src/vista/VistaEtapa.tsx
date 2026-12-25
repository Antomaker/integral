import { useEffect, useRef } from 'react';
import type { Actividad, Contenido, Etapa } from '../dominio/contenido';
import { direccion } from '../dominio/direccion';
import { estadoDeEtapa, type Confianza } from '../dominio/progreso';
import { Atlas } from './Atlas';
import { Aviso } from './Aviso';
import { VistaLeccion } from './VistaLeccion';
import { VistaPregunta } from './VistaPregunta';
import { VistaReto } from './VistaReto';

export type Registrar = (actividad: string, acierto: boolean, confianza?: Confianza) => void;
type Paso = Etapa['pasos'][number];
type Props = { etapa: Etapa; paso: string; contenido: Contenido; hechas: ReadonlySet<string>; registrar: Registrar };

export function VistaEtapa({ etapa, paso, contenido, hechas, registrar }: Props) {
  const estado = estadoDeEtapa(etapa, contenido.etapas, hechas).tipo;
  if (estado === 'bloqueada') {
    return <Aviso titulo="Esta etapa sigue cerrada" texto="El mapa te dice qué terminar antes." />;
  }
  const { pasos } = etapa;
  const indice = pasos.findIndex((p) => p.id === paso);
  const actual = pasos[indice];
  if (!actual) return <Aviso titulo="Ese paso no existe" texto="Puede que el contenido haya cambiado." />;

  const ir = (id: string) => direccion({ tipo: 'etapa', etapa: etapa.id, paso: id });
  return (
    <main className="etapa">
      <Pasos {...{ pasos, paso, hechas, ir }} />
      <section key={paso}>
        {actual.tipo === 'leccion' && actual.roadmap && <small>De tu roadmap: {actual.roadmap}</small>}
        <h1>{actual.titulo}</h1>
        {actual.tipo === 'leccion'
          ? <VistaLeccion leccion={actual} etapa={etapa} />
          : <VistaActividad {...{ registrar }} actividad={actual} hecha={hechas.has(actual.id)} />}
      </section>
      <Siguiente paso={pasos[indice + 1]} ir={ir} completa={estado === 'completa'} />
    </main>
  );
}

function Pasos({ pasos, paso, hechas, ir }: { pasos: Paso[]; paso: string; hechas: ReadonlySet<string>; ir: (id: string) => string }) {
  const actual = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    actual.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [paso]);
  return (
    <nav aria-label="Pasos de la etapa">
      <a href={direccion({ tipo: 'mapa' })}>← Mapa</a>
      <ol>
        {pasos.map((p) => (
          <li key={p.id}>
            <a ref={p.id === paso ? actual : null} href={ir(p.id)} aria-current={p.id === paso ? 'step' : undefined} className={p.tipo === 'leccion' ? 'lectura' : hechas.has(p.id) ? 'hecho' : ''}>
              {p.titulo}
              {hechas.has(p.id) && <span role="img" aria-label="superado"> ✓</span>}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Siguiente({ paso, ir, completa }: { paso: Paso | undefined; ir: (id: string) => string; completa: boolean }) {
  return (
    <footer>
      {completa && <a className="boton" href={direccion({ tipo: 'ciudad' })}>Ver lo que has levantado</a>}
      <a className="boton suave" href={paso ? ir(paso.id) : direccion({ tipo: 'mapa' })}>
        {paso ? `Siguiente: ${paso.titulo}` : 'Volver al mapa'}
      </a>
    </footer>
  );
}

function VistaActividad({ actividad, hecha, registrar }: { actividad: Actividad; hecha: boolean; registrar: Registrar }) {
  switch (actividad.tipo) {
    case 'pregunta':
      return <VistaPregunta pregunta={actividad} responder={(acierto, confianza) => registrar(actividad.id, acierto, confianza)} />;
    case 'atlas':
      return <Atlas leccion={actividad.leccion} hecha={hecha} />;
    default:
      return <VistaReto reto={actividad} terminar={(acierto) => registrar(actividad.id, acierto)} />;
  }
}
