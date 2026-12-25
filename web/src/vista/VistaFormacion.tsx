import { modeloDeEscudo } from '../borde/modelos';
import { direccion } from '../dominio/direccion';
import { estadoDeTramo, practicaDe, type EstadoTramo, type Formacion, type Tramo } from '../dominio/formacion';
import { paradasDeTramos, recorrido } from '../dominio/personaje';
import type { Intento } from '../dominio/progreso';
import { Caminante } from './Constructor';
import { ObjetoCercano } from './ObjetoCercano';
import { Parada } from './Parada';

type Props = { formacion: Formacion; hechas: ReadonlySet<string>; intentos: readonly Intento[]; ahora: number };

const ESTADO = { ganado: 'levantada', listo: 'obra', practica: 'obra' } as const;

/** El camino de una tecnología: un tramo por parada, con su escudo al lado. */
export function VistaFormacion({ formacion, hechas, intentos, ahora }: Props) {
  const { id, titulo, resumen, tramos } = formacion;
  const actual = tramos.find((tramo) => estadoDeTramo(tramo, hechas).tipo !== 'ganado');
  return (
    <main className="mapa">
      <a href={direccion({ tipo: 'inicio' })}>← Elegir tecnología</a>
      <div className="intro">
        <h1>{titulo}</h1>
        <p>{resumen}</p>
      </div>
      <Caminante recorrido={recorrido(paradasDeTramos(tramos, hechas), intentos, ahora)}>
      <ol className="camino">
        {tramos.map((tramo, i) => {
          const estado = estadoDeTramo(tramo, hechas);
          const objeto = estado.avance > 0 && (
            <ObjetoCercano modelo={modeloDeEscudo(tramo.id)} titulo={tramo.titulo} avance={estado.avance}
              etiqueta={`Escudo: ${tramo.titulo}`} href={direccion({ tipo: 'examen', tramo: tramo.id })} />
          );
          return (
            <Parada key={tramo.id} numero={i + 1} estado={ESTADO[estado.tipo]} objeto={objeto || undefined} silueta="escudo">
              <TarjetaDeTramo formacion={id} abierta={tramo === actual} {...{ tramo, estado, hechas }} />
            </Parada>
          );
        })}
      </ol>
      </Caminante>
      <p className="meta"><a className="boton" href={direccion({ tipo: 'mapa' })}>Desafío final: la tienda</a></p>
    </main>
  );
}

type TarjetaProps = { formacion: string; abierta: boolean; tramo: Tramo; estado: EstadoTramo; hechas: ReadonlySet<string> };

const RESUMEN = { ganado: () => '✓ Ganado', listo: () => 'Toca el examen', practica: (faltan: number, total: number) => `${total - faltan} de ${total} temas` } as const;

/** Solo se abre sola la que toca: las demás enseñan su título y cuánto llevas. */
function TarjetaDeTramo({ formacion, abierta, tramo, estado, hechas }: TarjetaProps) {
  return (
    <details className={`casilla ${estado.tipo}`} open={abierta}>
      <summary><h2>{tramo.titulo}</h2> <small>{RESUMEN[estado.tipo](estado.tipo === 'practica' ? estado.faltan.length : 0, tramo.temas.length)}</small></summary>
      <p>{tramo.resumen}</p>
      <ul>
        {tramo.temas.map((tema) => {
          const { aciertos, meta } = practicaDe(tema, hechas);
          return (
            <li key={tema.id} className={aciertos === meta ? 'hecho' : ''}>
              <a href={direccion({ tipo: 'tema', formacion, tema: tema.id })}>{tema.titulo}</a> <small>{aciertos === meta ? '✓ practicado' : `${aciertos} de ${meta}`}</small>
            </li>
          );
        })}
      </ul>
      <Examen tramo={tramo} estado={estado} />
      <small>{tramo.pedidoPor.length > 0 ? `La tienda lo pide en ${tramo.pedidoPor.map((t) => `«${t}»`).join(' y ')}.` : 'Optativo: la tienda no lo pide.'}</small>
    </details>
  );
}

function Examen({ tramo, estado }: { tramo: Tramo; estado: EstadoTramo }) {
  const href = direccion({ tipo: 'examen', tramo: tramo.id });
  switch (estado.tipo) {
    case 'ganado': return <p className="bien">Escudo ganado. <a href={href}>Repetir el examen</a></p>;
    case 'listo': return <a className="boton" href={href}>Examen: {tramo.titulo}</a>;
    default: return <small>El examen se abre al practicar todos los temas.</small>;
  }
}
