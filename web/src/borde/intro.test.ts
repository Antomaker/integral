import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { DURACION_INTRO } from '../dominio/intro';

it('el vídeo dura lo que esperan los textos', () => {
  const bytes = readFileSync('../contenido/ciudad/intro.mp4');
  const cabecera = bytes.indexOf('mvhd') + 4;
  expect(bytes.readUInt32BE(cabecera + 16) / bytes.readUInt32BE(cabecera + 12)).toBeCloseTo(DURACION_INTRO, 1);
});
