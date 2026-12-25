import { RUTAS, type Capitulo, type Contenido, type Escudo, type Etapa, type Ruta } from './contenido';
import { enEstudio } from './estudio';
import { estadoDeTramo, porGrupo, type EstadoTramo, type Formacion } from './formacion';
import { estadoDeEtapa } from './progreso';

/** Una etapa de la tienda, vista como edificio. Sin `etapa` es contenido previsto que aún no está escrito. */
export type Solar = {
  id: string;
  titulo: string;
  /** Posición de su capítulo, desde cero. */
  capitulo: number;
  estado: 'levantada' | 'obra' | 'parcela';
  etapa: Etapa | undefined;
  faltan: readonly Etapa[];
  escudos: readonly Escudo[];
};

type Sitio = { columna: number; fila: number };
export type Planta = { id: string; titulo: string; estado: 'pendiente' | 'practicando' | 'dominada' };
/** Una tecnología. Cada tramo es una planta, y solo cuentan como levantadas las que tienen su escudo. */
export type Torre = Sitio & { id: string; titulo: string; plantas: Planta[]; levantadas: number; enObra: boolean };
/** `libre` es el solar para la próxima tecnología; no hay si ya están todas. */
export type Ciudad = { torres: Torre[]; tienda: (Solar & Sitio)[]; libre: Sitio | undefined };

const POR_CALLE = 4;

/** Delante, las tecnologías que se estudian, por grupos; al fondo, los edificios abiertos de la tienda, que así no las tapan. */
export function ciudadDe(contenido: Contenido, hechas: ReadonlySet<string>, elegidas: readonly string[]): Ciudad {
  const tienda = solaresDe(contenido, hechas).filter((s) => s.estado !== 'parcela').map((s, i) => ({ ...s, ...sitio(i, 0) }));
  const primera = Math.ceil(tienda.length / POR_CALLE);
  const enOrden = porGrupo(contenido.formaciones).flatMap(({ formaciones }) => formaciones);
  const torres = enEstudio(enOrden, elegidas, hechas).map((f, i) => ({ ...torreDe(f, hechas), ...sitio(i, primera) }));
  return { torres, tienda, libre: torres.length < enOrden.length ? sitio(torres.length, primera) : undefined };
}

const sitio = (i: number, primera: number): Sitio => ({ columna: i % POR_CALLE, fila: primera + Math.floor(i / POR_CALLE) });

function torreDe({ id, titulo, tramos }: Formacion, hechas: ReadonlySet<string>): Omit<Torre, keyof Sitio> {
  const plantas = tramos.map((t) => ({ id: t.id, titulo: t.titulo, estado: estadoDePlanta(estadoDeTramo(t, hechas)) }));
  return { id, titulo, plantas, levantadas: plantas.filter((p) => p.estado === 'dominada').length, enObra: plantas.some((p) => p.estado === 'practicando') };
}

function estadoDePlanta({ tipo, avance }: EstadoTramo): Planta['estado'] {
  if (tipo === 'ganado') return 'dominada';
  return avance > 0 ? 'practicando' : 'pendiente';
}

export function solaresDe(contenido: Contenido, hechas: ReadonlySet<string>): Solar[] {
  return contenido.capitulos.flatMap((capitulo, i) =>
    RUTAS.flatMap((ruta) => solaresDeRuta(contenido, hechas, capitulo, i + 1, ruta)));
}

function solaresDeRuta({ etapas }: Contenido, hechas: ReadonlySet<string>, capitulo: Capitulo, numero: number, ruta: Ruta): Solar[] {
  const escritas = etapas.filter((e) => e.capitulo === numero && e.ruta === ruta);
  if (escritas.length > 0) return escritas.map((etapa) => solarDeEtapa(etapa, etapas, hechas));
  const titulo = capitulo.previsto[ruta];
  return titulo === undefined ? [] : [{ id: `${ruta}-${numero}`, titulo, capitulo: numero - 1, estado: 'parcela', etapa: undefined, faltan: [], escudos: [] }];
}

const ESTADO = { completa: 'levantada', abierta: 'obra', bloqueada: 'parcela' } as const;

function solarDeEtapa(etapa: Etapa, etapas: readonly Etapa[], hechas: ReadonlySet<string>): Solar {
  const estado = estadoDeEtapa(etapa, etapas, hechas);
  return {
    id: etapa.id, titulo: etapa.pieza?.titulo ?? etapa.titulo, capitulo: etapa.capitulo - 1, estado: ESTADO[estado.tipo], etapa,
    ...(estado.tipo === 'bloqueada' ? { faltan: estado.faltan, escudos: estado.escudos } : { faltan: [], escudos: [] }),
  };
}
