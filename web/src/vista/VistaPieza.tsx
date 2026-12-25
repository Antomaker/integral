import { useState } from 'react';
import type { Contenido, Etapa, Pieza } from '../dominio/contenido';
import { direccion } from '../dominio/direccion';
import { estadoDeEtapa } from '../dominio/progreso';
import { Aviso } from './Aviso';
import { BotonPaso } from './BotonPaso';
import { Maqueta } from './Maqueta';
import { Texto } from './Texto';

type Props = { id: string; contenido: Contenido; hechas: ReadonlySet<string> };

export function VistaPieza({ id, contenido, hechas }: Props) {
  const etapa = contenido.etapas.find((e) => e.id === id);
  if (!etapa?.pieza) return <Aviso titulo="Ese edificio no existe" texto="Puede que el contenido haya cambiado." />;
  const estado = estadoDeEtapa(etapa, contenido.etapas, hechas).tipo;
  if (estado === 'bloqueada') return <Aviso titulo="Este edificio sigue cerrado" texto="El mapa te dice qué terminar antes." />;
  return <Funcionamiento key={id} etapa={etapa} pieza={etapa.pieza} levantada={estado === 'completa'} />;
}

function Funcionamiento({ etapa, pieza, levantada }: { etapa: Etapa; pieza: Pieza; levantada: boolean }) {
  // `vez` cambia al repetir: es la misma animación, pero hay que lanzarla de nuevo.
  const [{ indice, vez }, setTurno] = useState({ indice: 0, vez: 0 });
  const paso = pieza.pasos[indice];

  const ir = (nuevo: number) => setTurno({ indice: nuevo, vez: 0 });
  const total = pieza.pasos.length;
  return (
    <main className="ciudad">
      <a href={direccion({ tipo: 'ciudad' })}>← Ciudad</a>
      <h1>{pieza.titulo}</h1>
      {!levantada && <p>Está en obra: <a href={direccion({ tipo: 'etapa', etapa: etapa.id, paso: 'leccion' })}>termina «{etapa.titulo}»</a> para levantarlo en tu ciudad.</p>}
      <div className="visor">
        {paso && <Maqueta animacion={{ etapa: etapa.id, numero: indice + 1, paso }} vez={vez} />}
        <div className="guia">
          <div className="paso" role="status">
            <small>Paso {indice + 1} de {total}</small>
            <h2>{paso?.titulo}</h2>
            <Texto>{paso?.texto ?? ''}</Texto>
          </div>
          <div className="confirmar">
            <BotonPaso texto="Anterior" destino={indice - 1} {...{ total, ir }} />
            <button type="button" className="boton suave" onClick={() => setTurno({ indice, vez: vez + 1 })}>Repetir</button>
            <BotonPaso texto="Siguiente" destino={indice + 1} {...{ total, ir }} />
          </div>
        </div>
      </div>
      <section className="cede">
        <h2>Lo que cedes</h2>
        <Texto>{pieza.cede}</Texto>
      </section>
      <section>
        <h2>Documentación oficial</h2>
        <ul>{pieza.documentacion.map(({ titulo, url }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{titulo}</a></li>)}</ul>
      </section>
    </main>
  );
}
