import { reaccionA } from '../dominio/personaje';
import { Constructor } from './Constructor';
import { useEffect, useRef, useState } from 'react';
import { barajar } from '../dominio/barajar';
import type { Pregunta, Tema } from '../dominio/contenido';
import type { Confianza } from '../dominio/progreso';
import { PasoAnimado } from './Maqueta';
import { Texto, TextoEnLinea } from './Texto';

const BOTONES: { confianza: Confianza; texto: string }[] = [
  { confianza: 'seguro', texto: 'Lo sé' },
  { confianza: 'dude', texto: 'Tengo dudas' },
  { confianza: 'adivine', texto: 'Adivino' },
];

type Props = {
  pregunta: Pregunta;
  tema?: Tema | undefined;
  responder: (acierto: boolean, confianza: Confianza) => void;
  /** En una sesión se pasa a otra pregunta; sin ella, se puede repetir esta. */
  siguiente?: (() => void) | undefined;
};
type Fase = { tipo: 'eligiendo'; elegida?: string } | { tipo: 'respondida'; elegida: string; confianza: Confianza };

const MARCA = { bien: '✓ Correcta', mal: '✗ Tu respuesta' };

const nuevoOrden = (p: Pregunta) => barajar([p.correcta, ...p.distractores], Math.random);

export function VistaPregunta({ pregunta, tema, responder, siguiente }: Props) {
  const [opciones, setOpciones] = useState(() => nuevoOrden(pregunta));
  const [fase, setFase] = useState<Fase>({ tipo: 'eligiendo' });
  const grupo = useRef<HTMLDivElement>(null);
  const respondida = fase.tipo === 'respondida';

  const contestar = (elegida: string, confianza: Confianza) => {
    setFase({ tipo: 'respondida', elegida, confianza });
    responder(elegida === pregunta.correcta, confianza);
  };
  const repetir = () => {
    setOpciones(nuevoOrden(pregunta));
    setFase({ tipo: 'eligiendo' });
    grupo.current?.focus();
  };

  return (
    <div className="pregunta">
      <Texto>{pregunta.enunciado}</Texto>
      <div role="group" aria-label="Opciones" ref={grupo} tabIndex={-1}>
        {opciones.map((opcion) => (
          <Opcion key={opcion} texto={opcion} elegida={fase.elegida === opcion} respondida={respondida}
            marca={respondida ? marca(opcion, pregunta.correcta, fase.elegida) : undefined}
            elegir={() => setFase({ tipo: 'eligiendo', elegida: opcion })} />
        ))}
      </div>
      {respondida ? (
        <Explicacion pregunta={pregunta} acierto={fase.elegida === pregunta.correcta} confianza={fase.confianza} {...{ tema, repetir, siguiente }} />
      ) : (
        <Confirmar elegida={fase.elegida} contestar={contestar} />
      )}
    </div>
  );
}

type PropsOpcion = { texto: string; elegida: boolean; respondida: boolean; marca: keyof typeof MARCA | undefined; elegir: () => void };

export function Opcion({ texto, elegida, respondida, marca, elegir }: PropsOpcion) {
  return (
    <button type="button" aria-pressed={elegida} disabled={respondida} className={marca} onClick={elegir}>
      <TextoEnLinea>{texto}</TextoEnLinea>
      {marca && <strong>{MARCA[marca]}</strong>}
    </button>
  );
}

function marca(opcion: string, correcta: string, elegida: string): keyof typeof MARCA | undefined {
  if (opcion === correcta) return 'bien';
  return opcion === elegida ? 'mal' : undefined;
}

function Confirmar({ elegida, contestar }: { elegida: string | undefined; contestar: (elegida: string, confianza: Confianza) => void }) {
  return (
    <div className="confirmar">
      <p>{elegida === undefined ? 'Elige una opción y di cuánto la sabes. Acertar adivinando no cuenta.' : '¿Cuánto lo sabes?'}</p>
      {BOTONES.map(({ confianza, texto }) => (
        <button key={confianza} type="button" className="boton suave" disabled={elegida === undefined}
          onClick={() => elegida !== undefined && contestar(elegida, confianza)}>
          {texto}
        </button>
      ))}
    </div>
  );
}

function titular(acierto: boolean, confianza: Confianza): string {
  if (!acierto) return 'No es esa';
  return confianza === 'adivine' ? 'Acertaste, pero adivinando: todavía no cuenta' : 'Correcto';
}

export function Documentacion({ tema }: { tema: Tema | undefined }) {
  if (tema?.doc === undefined) return null;
  return <p><a href={tema.doc} target="_blank" rel="noreferrer">Documentación oficial: {tema.titulo}</a></p>;
}

type PropsExplicacion = Pick<Props, 'pregunta' | 'tema' | 'siguiente'> & { acierto: boolean; confianza: Confianza; repetir: () => void };

function Explicacion({ pregunta, tema, acierto, confianza, repetir, siguiente }: PropsExplicacion) {
  const superada = acierto && confianza !== 'adivine';
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus();
  }, []);
  return (
    <div className={`resultado ${superada ? 'bien' : 'mal'}`}>
      <h2 ref={titulo} tabIndex={-1}>{titular(acierto, confianza)}</h2>
      <Constructor {...reaccionA({ id: `${pregunta.id}-${confianza}`, acierto: superada }, 'sigue')} />
      <Texto>{pregunta.explicacion}</Texto>
      {pregunta.trampa && <Texto>{`**La trampa:** ${pregunta.trampa}`}</Texto>}
      {pregunta.animacion && <PasoAnimado animacion={pregunta.animacion} />}
      <Documentacion tema={tema} />
      <small>{pregunta.verificada ? 'Fuente' : 'Sin verificar. Fuente'}: {pregunta.fuente}</small>
      {siguiente
        ? <button type="button" className="boton" onClick={siguiente}>Siguiente pregunta</button>
        : !superada && <button type="button" className="boton suave" onClick={repetir}>Intentar otra vez</button>}
    </div>
  );
}
