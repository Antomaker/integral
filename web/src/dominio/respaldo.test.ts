import { describe, expect, it } from 'vitest';
import { exportar, importar, leerIntento } from './respaldo';
import type { Intento } from './progreso';

const intento: Intento = { id: 'i1', actividad: 'java-this', fecha: '2026-12-10T10:00:00.000Z', acierto: true, confianza: 'seguro' };

describe('respaldo', () => {
  it('lo exportado se puede importar igual', () => {
    expect(importar(exportar([intento]))).toEqual({ ok: true, intentos: [intento] });
  });
  it.each([
    ['no es JSON', 'hola'],
    ['es de otra app', '{"app":"otra","intentos":[]}'],
    ['trae un intento sin actividad', JSON.stringify({ app: 'integral', version: 1, intentos: [{ ...intento, actividad: '' }] })],
    ['trae un intento roto', JSON.stringify({ app: 'integral', version: 1, intentos: [{ ...intento, acierto: 'sí' }] })],
  ])('rechaza el archivo si %s', (_, texto) => {
    expect(importar(texto)).toEqual({ ok: false });
  });
  it('descarta un intento guardado que está dañado', () => {
    expect(leerIntento('{"id":1}')).toBeUndefined();
    expect(leerIntento('{')).toBeUndefined();
    expect(leerIntento(JSON.stringify(intento))).toEqual(intento);
  });
});
