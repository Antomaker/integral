import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { PreguntaDeBanco, Tema } from '../dominio/contenido';
import type { Examen } from '../dominio/formacion';
import { corregir, responder, sortear, vence, type Nota, type Simulacro } from '../dominio/simulacro';
import { BotonPaso } from './BotonPaso';
import { Texto } from './Texto';
import type { Volver } from './Sesion';
import { useAhora } from './useAhora';
import { useSimulacro } from './useSimulacro';
import { Documentacion, Opcion } from './VistaPregunta';

type Props = {
  banco: Examen;
  titulo: string;
  volver: Volver;
  detalle: string;
  /** De dónde se sortea. Sin esto, del banco entero. */
  candidatas?: () => PreguntaDeBanco[];
  guardar: (nota: Nota) => void;
  premio?: (nota: Nota) => ReactNode;
};

export function VistaSimulacro({ banco, titulo, volver, detalle, candidatas, guardar, premio }: Props) {
  const [simulacro, cambiar] = useSimulacro(banco);
  const [nota, setNota] = useState<Nota>();

  const empezar = () => cambiar(sortear({ ...banco, preguntas: candidatas?.() ?? banco.preguntas }, Math.random, { id: crypto.randomUUID(), inicio: new Date().toISOString() }));
  const entregar = (hecho: Simulacro) => {
    const resultado = corregir(hecho, banco, new Date(Math.min(Date.now(), vence(hecho, banco))).toISOString());
    guardar(resultado);
    setNota(resultado);
    cambiar(undefined);
  };

  return (
    <main className="sesion">
      <a href={volver.href}>← {volver.texto}</a>
      <h1>{titulo}</h1>
      {simulacro && <EnCurso {...{ simulacro, banco, cambiar, entregar }} />}
      {!simulacro && nota && <Resultado nota={nota} temas={banco.temas} premio={premio?.(nota)} />}
      {!simulacro && !nota && (
        <>
          <p>{banco.simulacro.preguntas} preguntas en {banco.simulacro.minutos} minutos, sin pistas hasta entregar. El reloj no se para si cierras la página. Lo que falles vuelve al repaso. {detalle}</p>
          <button type="button" className="boton" onClick={empezar}>Empezar</button>
        </>
      )}
    </main>
  );
}

type EnCursoProps = { simulacro: Simulacro; banco: Examen; cambiar: (s: Simulacro) => void; entregar: (s: Simulacro) => void };

function EnCurso({ simulacro, banco, cambiar, entregar }: EnCursoProps) {
  const [indice, setIndice] = useState(0);
  const queda = Math.max(0, vence(simulacro, banco) - useAhora(1000));
  useEffect(() => {
    if (queda === 0) entregar(simulacro);
  });

  const total = simulacro.preguntas.length;
  const actual = simulacro.preguntas[indice];
  const pregunta = banco.preguntas.find((p) => p.id === actual?.id);
  const enBlanco = simulacro.preguntas.filter((p) => simulacro.respuestas[p.id] === undefined);
  if (!actual || !pregunta) return null;
  return (
    <>
      <div className="marcador">
        <p role="status">Pregunta {indice + 1} de {total}</p>
        <span role="timer" aria-label="Tiempo que queda">{reloj(queda)}</span>
      </div>
      <div className="pregunta">
        <Texto>{pregunta.enunciado}</Texto>
        <div role="group" aria-label="Opciones">
          {actual.opciones.map((opcion) => (
            <Opcion key={opcion} texto={opcion} elegida={simulacro.respuestas[actual.id] === opcion} respondida={false} marca={undefined}
              elegir={() => cambiar(responder(simulacro, actual.id, opcion))} />
          ))}
        </div>
      </div>
      <div className="confirmar">
        <BotonPaso texto="Anterior" destino={indice - 1} total={total} ir={setIndice} />
        <BotonPaso texto="Siguiente" destino={indice + 1} total={total} ir={setIndice} />
        {indice === total - 1 && enBlanco[0] && (
          <button type="button" className="boton suave" onClick={() => setIndice(simulacro.preguntas.findIndex((p) => p.id === enBlanco[0]?.id))}>
            Ir a la primera sin responder
          </button>
        )}
        <button type="button" className="boton entregar" onClick={() => entregar(simulacro)}>
          {enBlanco.length === 0 ? 'Entregar' : `Entregar, ${enBlanco.length} sin responder`}
        </button>
      </div>
    </>
  );
}

function reloj(ms: number): string {
  const segundos = Math.ceil(ms / 1000);
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
}

function Resultado({ nota, temas, premio }: { nota: Nota; temas: Record<string, Tema>; premio: ReactNode }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus();
  }, []);
  return (
    <>
      <h2 ref={titulo} tabIndex={-1}>{nota.aciertos} de {nota.total}</h2>
      {premio}
      <table className="temas">
        <thead><tr><th>Tema</th><th>Aciertos</th></tr></thead>
        <tbody>
          {nota.temas.map((t) => <tr key={t.titulo} className={t.aciertos === t.total ? 'bien' : ''}><td>{t.titulo}</td><td>{t.aciertos} de {t.total}</td></tr>)}
        </tbody>
      </table>
      {nota.falladas.length > 0 && <h2>Lo que vuelve al repaso</h2>}
      {nota.falladas.map(({ pregunta, respuesta }) => <Fallada key={pregunta.id} pregunta={pregunta} respuesta={respuesta} tema={temas[pregunta.tema]} />)}
    </>
  );
}

function Fallada({ pregunta, respuesta, tema }: { pregunta: PreguntaDeBanco; respuesta: string | undefined; tema: Tema | undefined }) {
  return (
    <article className="resultado mal">
      <Texto>{pregunta.enunciado}</Texto>
      {respuesta === undefined ? <p>La dejaste en blanco.</p> : <Texto>{`**Tu respuesta:** ${respuesta}`}</Texto>}
      <Texto>{`**Correcta:** ${pregunta.correcta}`}</Texto>
      <Texto>{pregunta.explicacion}</Texto>
      <Documentacion tema={tema} />
    </article>
  );
}
