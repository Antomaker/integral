import type { Solar } from './ciudad';
import { estadoDeTramo, practicaDe, sello, type Tramo } from './formacion';
import type { Intento } from './progreso';

/** Los gestos que trae `contenido/ciudad/personaje.glb`. */
export type Gesto = 'construir' | 'caerse' | 'celebrar';
export type Reaccion = { gesto: Gesto; mensaje: string };
/** Una parada vista desde el personaje: qué actividades son suyas, cuánto lleva y, si aún no se puede empezar, por qué. */
export type ParadaDelCamino = { titulo: string; ids: readonly string[]; hechas: number; total: number; completa: boolean; aviso?: string };
/** Aparece en `desde`, hace su gesto y, si `hasta` es otra parada, anda hasta ella. */
export type Recorrido = Reaccion & { desde: number; hasta: number };

export const ANIMO = [
  'Me he dado un buen golpe, pero así se aprende. Lee por qué y vuelve a intentarlo.',
  'Ese ladrillo no encajó. Mira la explicación y lo ponemos juntos.',
  'Fallar aquí sale barato: para eso se practica.',
  'Sin prisa: lo que fallas vuelve en el repaso hasta que lo sepas.',
];
export const FIN = ['¡Lo has terminado bien! Esto ya está en pie.', '¡Buen trabajo! Queda levantado.', '¡Hecho, y bien hecho!'];
const felicitar = (titulo: string) => `¡«${titulo}» terminada! Buen trabajo: ya está en pie.`;

/** La misma frase para el mismo intento, y frases distintas de un intento a otro. Sin azar: la regla es pura. */
function una(frases: readonly string[], id: string): string {
  let suma = 0;
  for (let i = 0; i < id.length; i += 1) suma += id.charCodeAt(i);
  // Stryker disable next-line StringLiteral: inalcanzable, el resto de dividir por la longitud siempre es un índice válido.
  return frases[suma % frases.length] ?? '';
}

/** Tras responder o entregar: `termina` dice si con eso se acabó la actividad, el reto o el examen. */
export function reaccionA({ id, acierto }: Pick<Intento, 'id' | 'acierto'>, alcance: 'sigue' | 'termina'): Reaccion {
  if (!acierto) return { gesto: 'caerse', mensaje: una(ANIMO, id) };
  if (alcance === 'termina') return { gesto: 'celebrar', mensaje: una(FIN, id) };
  return { gesto: 'construir', mensaje: 'Un ladrillo más. Sigue así.' };
}

const RECIENTE = 10 * 60_000;
const cuenta = ({ titulo, hechas, total }: ParadaDelCamino) => `«${titulo}»: ${hechas} de ${total}.`;

/** Dónde está el personaje al abrir el camino y qué hace. Solo reacciona a lo de los últimos diez minutos. */
export function recorrido(paradas: readonly ParadaDelCamino[], intentos: readonly Intento[], ahora: number): Recorrido {
  const destino = paradas.find((p) => !p.completa);
  if (!destino) return { desde: paradas.length - 1, hasta: paradas.length - 1, gesto: 'celebrar', mensaje: 'Camino terminado. Todo lo de aquí está en pie.' };
  // Con la misma fecha gana el que se guardó después.
  const ultimo = intentos
    .flatMap((intento) => {
      const parada = ahora - Date.parse(intento.fecha) <= RECIENTE ? paradas.find((p) => p.ids.includes(intento.actividad)) : undefined;
      return parada ? [{ intento, parada }] : [];
    })
    .reduce<{ intento: Intento; parada: ParadaDelCamino } | undefined>((mas, otro) => (mas && mas.intento.fecha > otro.intento.fecha ? mas : otro), undefined);
  const objetivo = paradas.indexOf(destino);
  if (!ultimo) return { desde: Math.max(0, objetivo - 1), hasta: objetivo, gesto: 'construir', mensaje: destino.aviso ?? `Seguimos con ${cuenta(destino)}` };
  return reaccionEn(paradas.indexOf(ultimo.parada), ultimo.parada, ultimo.intento, objetivo);
}

function reaccionEn(donde: number, parada: ParadaDelCamino, { id, acierto }: Intento, objetivo: number): Recorrido {
  if (!acierto) return { desde: donde, hasta: donde, gesto: 'caerse', mensaje: una(ANIMO, id) };
  if (parada.completa) return { desde: donde, hasta: objetivo, gesto: 'celebrar', mensaje: felicitar(parada.titulo) };
  return { desde: Math.max(0, donde - 1), hasta: donde, gesto: 'construir', mensaje: `Un ladrillo más en ${cuenta(parada)}` };
}

export type Clip = Gesto | 'andar';
/** Segundos de cada animación del modelo: la secuencia espera a que termine una para empezar la siguiente. */
export const DURACION: Readonly<Record<Clip, number>> = { andar: 2, construir: 2.4, caerse: 3, celebrar: 2.4 };
/** Al acabar el paso, el personaje está en `parada`; durante el paso suena `clip`. */
export type PasoDelPersonaje = { parada: number; clip: Clip };

export function pasosDe({ desde, hasta, gesto }: Recorrido): PasoDelPersonaje[] {
  const ir: PasoDelPersonaje[] = desde === hasta ? [] : [{ parada: hasta, clip: 'andar' }];
  if (gesto === 'construir') return [...ir, { parada: hasta, clip: 'construir' }];
  return [{ parada: desde, clip: gesto }, ...(ir.length > 0 ? [...ir, { parada: hasta, clip: 'construir' as const }] : [])];
}

const lista = (titulos: readonly string[]) => titulos.map((t) => `«${t}»`).join(' y ');

/** La tienda: una parada por etapa. Una parcela sin escribir no se puede construir y el personaje la salta. */
export function paradasDeSolares(solares: readonly Solar[], hechas: ReadonlySet<string>): ParadaDelCamino[] {
  return solares.map(({ etapa, estado, titulo, escudos }) => {
    if (!etapa) return { titulo, ids: [], hechas: 0, total: 0, completa: true };
    const ids = etapa.actividades.map((a) => a.id);
    const aviso = escudos.length > 0 ? { aviso: `Para entrar en «${etapa.titulo}», gana antes el escudo ${lista(escudos.map((e) => e.titulo))}.` } : {};
    return { titulo: etapa.titulo, ids, hechas: ids.filter((id) => hechas.has(id)).length, total: ids.length, completa: estado === 'levantada', ...aviso };
  });
}

/** Una formación: una parada por tramo. El examen también cuenta, para que el personaje reaccione a él. */
export function paradasDeTramos(tramos: readonly Tramo[], hechas: ReadonlySet<string>): ParadaDelCamino[] {
  return tramos.map((tramo) => {
    const practicas = tramo.temas.map((t) => practicaDe(t, hechas));
    const suma = (clave: 'aciertos' | 'meta') => practicas.reduce((total, p) => total + p[clave], 0);
    const { tipo } = estadoDeTramo(tramo, hechas);
    const ids = [...tramo.temas.flatMap((t) => t.preguntas.map((p) => p.id)), sello(tramo.id)];
    const aviso = tipo === 'listo' ? { aviso: `Te toca el examen de «${tramo.titulo}».` } : {};
    return { titulo: tramo.titulo, ids, hechas: suma('aciertos'), total: suma('meta'), completa: tipo === 'ganado', ...aviso };
  });
}
