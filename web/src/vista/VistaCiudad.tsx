import { useCallback, useMemo, useRef } from 'react';
import type { Colocado } from '../borde/escena';
import { modeloComun, modeloDePieza, modeloDeTorre } from '../borde/modelos';
import { ciudadDe, type Ciudad, type Planta, type Solar, type Torre } from '../dominio/ciudad';
import type { Contenido } from '../dominio/contenido';
import { direccion } from '../dominio/direccion';
import { CampoAcceso } from './CampoAcceso';
import type { Acceso } from './useAcceso';
import { useEscena } from './useEscena';

type Props = { contenido: Contenido; hechas: ReadonlySet<string>; elegidas: readonly string[]; acceso: Acceso };

const aTorre = (id: string) => direccion({ tipo: 'formacion', formacion: id });
const ELEGIR = direccion({ tipo: 'inicio' });
const aEdificio = (id: string) => direccion({ tipo: 'pieza', etapa: id });

// Una tecnología y una etapa podrían llamarse igual: en la escena se distinguen por la dirección a la que llevan.
const colocadosDe = ({ torres, tienda, libre }: Ciudad): Colocado[] => [
  ...torres.map(({ id, titulo, columna, fila, levantadas, enObra }) => ({ id: aTorre(id), url: modeloDeTorre(id), columna, fila, rotulo: titulo, obra: { levantadas, enObra } })),
  ...tienda.map(({ id, estado, columna, fila }) => ({ id: aEdificio(id), url: estado === 'levantada' ? modeloDePieza(id) : modeloComun('obra'), columna, fila, rotulo: undefined })),
  ...(libre ? [{ id: ELEGIR, url: modeloComun('parcela'), ...libre, rotulo: '+ Añadir' }] : []),
];

export function VistaCiudad({ contenido, hechas, elegidas, acceso }: Props) {
  const { abierto } = acceso;
  const hueco = useRef<HTMLDivElement>(null);
  const ciudad = useMemo(() => ciudadDe(contenido, hechas, elegidas), [contenido, hechas, elegidas]);
  const abrir = useCallback(async (caja: HTMLElement) => {
    const { abrirPlano } = await import('../borde/escena');
    return abrirPlano(caja, colocadosDe(ciudad), (id) => { if (id) window.location.hash = id; }, { hueco: hueco.current, abierto });
  }, [ciudad, abierto]);
  const [caja, estado] = useEscena(abrir);

  return (
    <main className="ciudad">
      <h1>Tu ciudad</h1>
      <p>Cada escudo levanta una planta.</p>
      <div className="cielo">
        <div className="escena plano" ref={caja} aria-hidden />
        <CampoAcceso {...acceso} hueco={hueco} />
      </div>
      {estado.tipo === 'sin3d' && <p>Este navegador no puede dibujar en 3D. Aquí tienes la misma ciudad en una lista.</p>}
      {ciudad.libre && <p><a className={ciudad.torres.length === 0 ? 'boton' : 'boton suave'} href={ELEGIR}>Añadir una tecnología</a></p>}
      <ul className="torres" aria-label="Tecnologías">
        {ciudad.torres.map((t) => <FichaDeTorre key={t.id} torre={t} />)}
      </ul>
      {ciudad.tienda.length > 0 && (
        <section>
          <h2>La tienda</h2>
          <ul className="piezas" aria-label="La tienda">
            {ciudad.tienda.map((s) => <Pieza key={s.id} solar={s} hechas={hechas} />)}
          </ul>
        </section>
      )}
    </main>
  );
}

const SENAL: Record<Planta['estado'], string> = { dominada: '✓', practicando: 'En obra', pendiente: '' };

function FichaDeTorre({ torre }: { torre: Torre }) {
  return (
    <li>
      <details className="casilla">
        <summary><h3>{torre.titulo}</h3> <small>{torre.levantadas} de {torre.plantas.length} plantas</small></summary>
        <ol>
          {torre.plantas.map((p) => <li key={p.id} className={p.estado}>{p.titulo} <small>{SENAL[p.estado]}</small></li>)}
        </ol>
        <a href={aTorre(torre.id)}>Ir a {torre.titulo}</a>
      </details>
    </li>
  );
}

function Pieza({ solar, hechas }: { solar: Solar; hechas: ReadonlySet<string> }) {
  return (
    <li className={solar.estado}>
      <a href={aEdificio(solar.id)}>{solar.titulo}</a>
      <small>{situacion(solar, hechas)}</small>
    </li>
  );
}

function situacion({ estado, etapa }: Solar, hechas: ReadonlySet<string>): string {
  const actividades = etapa?.actividades ?? [];
  return estado === 'levantada' ? 'Levantado' : `En obra: ${actividades.filter((a) => hechas.has(a.id)).length} de ${actividades.length}`;
}
