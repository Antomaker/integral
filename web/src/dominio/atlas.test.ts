import { describe, expect, it } from 'vitest';
import { CLAVE_ATLAS, intentosDelAtlas } from './atlas';
import type { Actividad } from './contenido';

const actividades: Actividad[] = [
  { tipo: 'atlas', id: 'atlas-peticion', titulo: 't', conceptos: ['c'], leccion: 'peticion' },
  { tipo: 'atlas', id: 'atlas-cache', titulo: 't', conceptos: ['c'], leccion: 'cache' },
  { tipo: 'mongo', id: 'peticion', titulo: 't', conceptos: ['c'], enunciado: '', pistas: [], inicial: '', comprobacion: '', esperado: [] },
];

describe('intentosDelAtlas', () => {
  it('convierte cada lección terminada en un intento con id fijo', () => {
    expect(intentosDelAtlas('{"lec":{"peticion":1,"cache":0}}', actividades, 'HOY')).toEqual([
      { id: 'atlas-peticion', actividad: 'atlas-peticion', fecha: 'HOY', acierto: true },
    ]);
  });
  it('lee la clave que escribe el atlas', () => {
    expect(CLAVE_ATLAS).toBe('atlas-progreso');
  });
  it('solo marca lecciones del atlas', () => {
    expect(intentosDelAtlas('{"lec":{"undefined":1}}', actividades, 'HOY')).toEqual([]);
  });
  it.each([null, '', '{', '[]', 'null', '{"lec":3}', '{"done":{}}'])('con «%s» no hay intentos', (guardado) => {
    expect(intentosDelAtlas(guardado, actividades, 'HOY')).toEqual([]);
  });
});
