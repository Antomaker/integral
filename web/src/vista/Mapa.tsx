import type { Contenido, Etapa, Ruta } from '../dominio/contenido';
import { solaresDe, type Solar } from '../dominio/ciudad';
import { direccion } from '../dominio/direccion';
import { estadoDeEtapa, primerPaso } from '../dominio/progreso';
import { modeloDePieza } from '../borde/modelos';
import { paradasDeSolares, recorrido } from '../dominio/personaje';
import type { Intento } from '../dominio/progreso';
import { Caminante } from './Constructor';
import { ObjetoCercano } from './ObjetoCercano';
import { Parada } from './Parada';

const NOMBRE: Record<Ruta, string> = { java: 'Java', datos: 'Datos', spring: 'Spring', arquitectura: 'Arquitectura' };

type Props = { contenido: Contenido; hechas: ReadonlySet<string> };
type PropsMapa = Props & { intentos: readonly Intento[]; ahora: number };

/** El camino entero, de arriba abajo. Cada parada tiene a un lado la etapa y, al otro, su edificio, que crece con lo que llevas hecho. */
export function Mapa({ contenido, hechas, intentos, ahora }: PropsMapa) {
  const solares = solaresDe(contenido, hechas);
  const siguiente = solares.find((s) => s.estado === 'obra')?.etapa;
  const toca = solares.find((s) => s.estado !== 'levantada');
  return (
    <main className="mapa">
      <a href={direccion({ tipo: 'inicio' })}>← Elegir tecnología</a>
      <div className="intro">
        <h1>Una tienda, cuatro miradas</h1>
        <p>La misma tienda en Java, datos, Spring y arquitectura.</p>
        {siguiente && <p><a className="boton" href={aEtapa(siguiente, hechas)}>Seguir: {siguiente.titulo}</a></p>}
      </div>
      <Caminante recorrido={recorrido(paradasDeSolares(solares, hechas), intentos, ahora)}>
      <ol className="camino">
        {contenido.capitulos.map((capitulo, fila) => (
          <li key={capitulo.titulo}>
            <h2><span aria-hidden>{fila + 1}</span> {capitulo.titulo}</h2>
            <ol>
              {solares.map((solar, i) => solar.capitulo === fila && <ParadaDeEtapa key={solar.id} abierta={solar === toca} numero={i + 1} {...{ solar, contenido, hechas }} />)}
            </ol>
          </li>
        ))}
      </ol>
      </Caminante>
    </main>
  );
}

const aEtapa = (etapa: Etapa, hechas: ReadonlySet<string>) => direccion({ tipo: 'etapa', etapa: etapa.id, paso: primerPaso(etapa, hechas) });

function ParadaDeEtapa({ solar, numero, abierta, contenido, hechas }: Props & { solar: Solar; numero: number; abierta: boolean }) {
  const { etapa, estado, titulo } = solar;
  const avance = etapa && estado !== 'parcela' ? avanceDe(etapa, hechas) : 0;
  const objeto = etapa && avance > 0
    ? <ObjetoCercano modelo={modeloDePieza(etapa.id)} etiqueta={`Ver por dentro: ${titulo}`} href={direccion({ tipo: 'pieza', etapa: etapa.id })} {...{ titulo, avance }} />
    : undefined;
  return (
    <Parada {...{ numero, estado, objeto }}>
      {etapa ? <Tarjeta {...{ etapa, abierta, contenido, hechas }} /> : <div className="casilla prevista"><small>En preparación</small><p>{titulo}</p></div>}
    </Parada>
  );
}

const avanceDe = ({ actividades }: Etapa, hechas: ReadonlySet<string>) => actividades.filter((a) => hechas.has(a.id)).length / actividades.length;

/** Una etapa cerrada solo enseña lo que pide si es la que toca. */
function Tarjeta({ etapa, abierta, contenido, hechas }: Props & { etapa: Etapa; abierta: boolean }) {
  const estado = estadoDeEtapa(etapa, contenido.etapas, hechas);
  if (estado.tipo === 'bloqueada') {
    return (
      <details className="casilla bloqueada" open={abierta}>
        <summary><h3>{etapa.titulo}</h3> <small>{NOMBRE[etapa.ruta]}</small></summary>
        <p>Necesitas:</p>
        <ul>
          {estado.faltan.map((e) => <li key={e.id}><a href={aEtapa(e, hechas)}>{e.titulo}</a></li>)}
          {estado.escudos.map((e) => <li key={e.id}><a href={direccion({ tipo: 'examen', tramo: e.id })}>Escudo {e.titulo}</a></li>)}
        </ul>
      </details>
    );
  }
  const total = etapa.actividades.length;
  const avance = estado.tipo === 'completa' ? total : estado.hechas;
  return (
    <a className={`casilla ${estado.tipo}`} href={aEtapa(etapa, hechas)}>
      <small>{NOMBRE[etapa.ruta]}</small>
      <h3>{etapa.titulo}</h3>
      <p>{etapa.resumen}</p>
      <progress value={avance} max={total} aria-label={`${avance} de ${total} actividades`} />
      <small>{estado.tipo === 'completa' ? 'Completa' : `${avance} de ${total}`}</small>
    </a>
  );
}
