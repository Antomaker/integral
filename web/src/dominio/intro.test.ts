import { expect, it } from 'vitest';
import { conIntro, DURACION_INTRO, ESCENAS, textoEn } from './intro';

it('cada momento del vídeo tiene su texto, y el último se queda', () => {
  expect(textoEn(0)).toBe('La ciudad vivía en paz.');
  expect(textoEn(-1)).toBe('La ciudad vivía en paz.');
  expect(textoEn(4.99)).toBe('La ciudad vivía en paz.');
  expect(textoEn(5)).toBe('Hasta que un sismo la destruyó.');
  expect(textoEn(DURACION_INTRO)).toBe('Ayúdanos a restaurar la ciudad mientras aprendes fundamentos de desarrollo.');
});
it('hay tiempo para leer cada texto: 20 caracteres por segundo como mucho', () => {
  ESCENAS.forEach(({ desde, texto }, i) => {
    const hasta = ESCENAS[i + 1]?.desde ?? DURACION_INTRO + 1; // el último no se quita al acabar
    expect(texto.length / (hasta - desde), texto).toBeLessThanOrEqual(20);
  });
});
it('la intro sale al abrir la portada por primera vez, y cuando se pide', () => {
  expect(conIntro({ tipo: 'inicio' }, false)).toEqual({ tipo: 'intro' });
  expect(conIntro({ tipo: 'inicio' }, true)).toEqual({ tipo: 'inicio' });
  expect(conIntro({ tipo: 'intro' }, true)).toEqual({ tipo: 'intro' });
  expect(conIntro({ tipo: 'mapa' }, false)).toEqual({ tipo: 'mapa' });
});
