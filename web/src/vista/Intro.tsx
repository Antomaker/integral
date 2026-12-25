import { useRef, useState } from 'react';
import final from '../../../contenido/ciudad/intro.jpg';
import video from '../../../contenido/ciudad/intro.mp4';
import { DURACION_INTRO, ESCENAS, textoEn } from '../dominio/intro';
import { quieto } from './movimiento';

type Props = { terminar: () => void };

/** La historia de la ciudad. Con movimiento reducido, o si el vídeo no carga, se lee sobre su última imagen. */
export function Intro({ terminar }: Props) {
  const [leida, setLeida] = useState(quieto);
  return (
    <main className="historia">
      <h1>La ciudad de Integral</h1>
      {leida ? <Leida terminar={terminar} /> : <Animada terminar={terminar} alFallar={() => setLeida(true)} />}
    </main>
  );
}

function Leida({ terminar }: Props) {
  return (
    <>
      <img src={final} alt="" />
      <div className="relato">
        {ESCENAS.map(({ texto }) => <p key={texto}>{texto}</p>)}
        <button type="button" className="boton" onClick={terminar}>Empezar</button>
      </div>
    </>
  );
}

function Animada({ terminar, alFallar }: Props & { alFallar: () => void }) {
  const pelicula = useRef<HTMLVideoElement>(null);
  const [segundo, setSegundo] = useState(0);
  const [parada, setParada] = useState(true);
  const acabada = segundo >= DURACION_INTRO;
  const alternar = () => (parada ? pelicula.current?.play() : pelicula.current?.pause());
  return (
    <>
      <video ref={pelicula} src={video} muted autoPlay playsInline aria-hidden onError={alFallar}
        onPlay={() => setParada(false)} onPause={() => setParada(true)}
        onTimeUpdate={(e) => setSegundo(e.currentTarget.currentTime)} onEnded={() => setSegundo(DURACION_INTRO)} />
      <div className="relato">
        <p role="status">{textoEn(segundo)}</p>
        <div>
          {!acabada && <button type="button" className="boton suave" onClick={() => void alternar()}>{parada ? 'Seguir' : 'Pausar'}</button>}
          <button type="button" className={acabada ? 'boton' : 'boton suave'} onClick={terminar}>{acabada ? 'Empezar' : 'Saltar'}</button>
        </div>
      </div>
    </>
  );
}
