import { afterEach, expect, it, vi } from 'vitest';
import { buscarVacantes } from './ofertas';

const responder = (estado: number, cuerpo: string) => vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(cuerpo, { status: estado }))));
afterEach(() => vi.unstubAllGlobals());

it('pregunta a Get on Board por lo escrito', async () => {
  responder(200, '{"data":[],"meta":{"total_pages":1}}');
  expect(await buscarVacantes('C# & Java')).toEqual({ tipo: 'encontradas', vacantes: [], hayMas: false });
  const url = new URL(vi.mocked(fetch).mock.calls[0]?.[0] as string);
  expect(url.origin + url.pathname).toBe('https://www.getonbrd.com/api/v0/search/jobs');
  expect(Object.fromEntries(url.searchParams)).toEqual({ query: 'C# & Java', per_page: '50', expand: '["company"]' });
});

it.each([[500, '{"data":[],"meta":{"total_pages":1}}'], [200, '<html>'], [200, '{}']])('un %i con «%s» no es «no hay vacantes»', async (estado, cuerpo) => {
  responder(estado, cuerpo);
  expect(await buscarVacantes('Java')).toEqual({ tipo: 'sin-respuesta' });
});

it('sin conexión tampoco', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('red'))));
  expect(await buscarVacantes('Java')).toEqual({ tipo: 'sin-respuesta' });
});
