import { reaccionA } from '../dominio/personaje';
import { Constructor } from './Constructor';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { PostgreSQL, sql } from '@codemirror/lang-sql';
import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import { useEffect, useRef, useState } from 'react';
import { evaluar, hayTaller, type Respuesta } from '../borde/taller';
import type { Reto } from '../dominio/contenido';
import { Texto } from './Texto';
import { useBorrador } from './useBorrador';
import { useOscuro } from './useOscuro';

// El componente deja aria-label en su contenedor; el nombre hace falta en el campo donde se escribe.
const nombre = EditorView.contentAttributes.of({ 'aria-label': 'Tu código' });
const EXTENSIONES = { java: [java(), nombre], sql: [sql({ dialect: PostgreSQL }), nombre], mongo: [javascript(), nombre] };
const TITULO: Record<Respuesta['resultado'], string> = {
  aprobado: 'Aprobado',
  fallo: 'Todavía no: el resultado no es el esperado',
  'no-ejecuta': 'Tu código no se puede ejecutar',
  tiempo: 'Se agotó el tiempo',
  'sin-taller': 'El taller no está disponible. Esto no cuenta como intento',
};

export function VistaReto({ reto, terminar }: { reto: Reto; terminar: (acierto: boolean) => void }) {
  const [codigo, setCodigo] = useBorrador(reto.id, reto.inicial);
  const [respuesta, setRespuesta] = useState<Respuesta>();
  const [probando, setProbando] = useState(false);
  const oscuro = useOscuro();

  const probar = async () => {
    if (probando) return;
    setProbando(true);
    const nueva = await evaluar(reto, codigo);
    setProbando(false);
    setRespuesta(nueva);
    if (nueva.resultado !== 'sin-taller') terminar(nueva.resultado === 'aprobado');
  };

  return (
    <div className="reto">
      <div className="encargo">
        <Texto>{reto.enunciado}</Texto>
        <Pistas pistas={reto.pistas} />
      </div>
      <div className="mesa">
        <CodeMirror value={codigo} onChange={setCodigo} extensions={EXTENSIONES[reto.tipo]} theme={oscuro ? 'dark' : 'light'}
          indentWithTab={false} minHeight="220px" />
        <div className="confirmar">
          {hayTaller(window.location.hostname) ? (
            <button type="button" className="boton" aria-disabled={probando} onClick={() => void probar()}>
              {probando ? 'Probando…' : 'Probar mi código'}
            </button>
          ) : <SinTaller />}
          {codigo !== reto.inicial && <button type="button" className="boton suave" onClick={() => setCodigo(reto.inicial)}>Empezar de nuevo</button>}
        </div>
        {respuesta && <Veredicto respuesta={respuesta} />}
      </div>
    </div>
  );
}

function SinTaller() {
  return <p>Esta demo no ejecuta código. <a href="https://github.com/Antomaker/integral#probarlo">Descarga Integral</a> para probarlo en tu equipo.</p>;
}

function Pistas({ pistas }: { pistas: readonly string[] }) {
  const [vistas, setVistas] = useState(0);
  return (
    <>
      {vistas > 0 && <ol className="pistas" aria-label="Pistas">{pistas.slice(0, vistas).map((pista) => <li key={pista}><Texto>{pista}</Texto></li>)}</ol>}
      {vistas < pistas.length && (
        <button type="button" className="boton suave" onClick={() => setVistas(vistas + 1)}>Dame una pista ({vistas + 1} de {pistas.length})</button>
      )}
    </>
  );
}

function Veredicto({ respuesta }: { respuesta: Respuesta }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    caja.current?.scrollIntoView({ block: 'nearest' });
  }, [respuesta]);
  return (
    <div ref={caja} className={`resultado ${respuesta.resultado === 'aprobado' ? 'bien' : 'mal'}`} role="status">
      <h2>{TITULO[respuesta.resultado]}</h2>
      {respuesta.resultado !== 'sin-taller' && <Constructor {...reaccionA({ id: respuesta.detalle, acierto: respuesta.resultado === 'aprobado' }, 'termina')} />}
      <pre>{respuesta.detalle}</pre>
      {respuesta.resultado === 'sin-taller' && (
        <p>Arráncalo con <code>npm start</code> desde <code>integral/</code>, con Docker encendido. El resto de la app funciona igual.</p>
      )}
    </div>
  );
}
