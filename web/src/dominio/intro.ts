import type { Pantalla } from './direccion';

/** Segundos que dura el vídeo de blender/intro.py. Los textos van con sus escenas: si se mueve una, se mueve su texto. */
export const DURACION_INTRO = 24;

export type Escena = { desde: number; texto: string };

export const ESCENAS = [
  { desde: 0, texto: 'La ciudad vivía en paz.' },
  { desde: 5, texto: 'Hasta que un sismo la destruyó.' },
  { desde: 11, texto: 'Solo quedó en pie el atlas, con los planos de la ciudad.' },
  { desde: 14, texto: 'Son la arquitectura de software: requisitos, estilos y patrones.' },
  { desde: 17.6, texto: 'Con cada cosa que aprendas, volverá una planta.' },
  { desde: 20.4, texto: 'Ayúdanos a restaurar la ciudad mientras aprendes fundamentos de desarrollo.' },
] as const satisfies readonly Escena[];

export const textoEn = (segundo: number): string => ESCENAS.findLast((e) => e.desde <= segundo)?.texto ?? ESCENAS[0].texto;

/** La historia se cuenta una vez, al entrar por la portada. Quien llega a una dirección concreta va directo a ella. */
export const conIntro = (pantalla: Pantalla, vista: boolean): Pantalla => (pantalla.tipo === 'inicio' && !vista ? { tipo: 'intro' } : pantalla);
