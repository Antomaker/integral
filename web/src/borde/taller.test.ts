import { afterEach, expect, it, vi } from 'vitest';
import type { Reto } from '../dominio/contenido';
import { evaluar, hayTaller } from './taller';

const comun = { id: 'r', titulo: 'R', conceptos: ['c'], enunciado: 'e', pistas: [], inicial: 'i' };
const deJava: Reto = { ...comun, tipo: 'java', clase: 'Producto', pruebas: 'p' };
const deSql: Reto = { ...comun, tipo: 'sql', comprobacion: 'c', esperado: [1] };
const responder = (estado: number, cuerpo: string) => vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(cuerpo, { status: estado }))));
const enviado = () => {
  const [ruta, opciones] = vi.mocked(fetch).mock.calls[0] ?? [];
  return [ruta, JSON.parse(opciones?.body as string) as unknown];
};
afterEach(() => vi.unstubAllGlobals());

it('envía a cada taller lo que necesita', async () => {
  responder(200, '{"resultado":"aprobado","detalle":"ok"}');
  expect(await evaluar(deJava, 'x')).toEqual({ resultado: 'aprobado', detalle: 'ok' });
  expect(enviado()).toEqual(['/taller/java', { clase: 'Producto', codigo: 'x', pruebas: 'p' }]);

  responder(200, '{"resultado":"fallo","detalle":"no"}');
  await evaluar(deSql, 'y');
  expect(enviado()).toEqual(['/taller/sql', { codigo: 'y', comprobacion: 'c', esperado: [1] }]);
});

it.each([
  [503, '{"detail":"Docker apagado"}', 'Docker apagado'],
  [502, '', 'El taller respondió 502.'],
  [200, '<html>', 'No hubo respuesta del taller.'],
])('un %i no es un fallo de quien aprende', async (estado, cuerpo, detalle) => {
  responder(estado, cuerpo);
  expect(await evaluar(deJava, 'x')).toEqual({ resultado: 'sin-taller', detalle });
});

it.each([['localhost', true], ['127.0.0.1', true], ['antomaker.github.io', false], ['localhost.ejemplo.com', false]])('en %s, ¿hay taller? %s', (equipo, hay) => {
  expect(hayTaller(equipo)).toBe(hay);
});

it('sin conexión tampoco', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('red'))));
  expect((await evaluar(deJava, 'x')).resultado).toBe('sin-taller');
});
