import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { App } from './App';
import { almacenCon, contenidoReal as contenido, prepararNavegador } from './entorno.test.util';

prepararNavegador();

const oferta = (n: number) => ({
  id: `v${n}`, links: { public_url: `https://www.getonbrd.com/jobs/v${n}` },
  attributes: { title: `Java ${n}`, published_at: 1797864727, remote: true, countries: ['Remote'], min_salary: 2000, max_salary: 3000, seniority: { data: { id: 2 } }, company: { data: { attributes: { name: 'Acme', web: 'http://acme.com' } } } },
});
const responder = (cuantas: number, paginas = 1, status = 200) =>
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify({ data: Array.from({ length: cuantas }, (_, n) => oferta(n + 1)), meta: { total_pages: paginas } }), { status }))));

function abrir() {
  window.location.hash = '#/empleo';
  render(<App contenido={contenido} almacen={almacenCon([])} />);
  return within(screen.getByRole('heading', { level: 2, name: 'Backend con Java' }).closest('.puesto') as HTMLElement);
}
const buscar = (java: ReturnType<typeof abrir>) => fireEvent.click(java.getByRole('button', { name: 'Buscar vacantes' }));

it('solo consulta al pulsar, y cada vacante dice en qué dominio se aplica', async () => {
  responder(1);
  const java = abrir();
  expect(fetch).not.toHaveBeenCalled();
  buscar(java);
  const enlace = await java.findByRole('link', { name: 'Ver y aplicar en www.getonbrd.com: Java 1' });
  expect(enlace.getAttribute('href')).toBe('https://www.getonbrd.com/jobs/v1');
  expect(java.getByRole('link', { name: 'acme.com' }).getAttribute('href')).toBe('http://acme.com/');
  expect(java.getByText(/Junior · Remoto · US\$ 2000 a 3000 al mes · publicada el 21 de diciembre de 2026 · Fuente: Get on Board/)).toBeTruthy();
  expect(java.getByRole('status').textContent).toBe('1 vacante con «Java».');
});

it('se puede buscar otra cosa, y sin coincidencias lo dice', async () => {
  responder(0);
  const java = abrir();
  fireEvent.change(java.getByRole('searchbox', { name: 'Qué buscar' }), { target: { value: '  Quarkus ' } });
  buscar(java);
  expect(await java.findByText('Ninguna vacante con «Quarkus». Prueba con menos palabras: tienen que aparecer todas.')).toBeTruthy();
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining('query=Quarkus&'));
});

it('enseña diez y guarda el resto detrás de un botón', async () => {
  responder(12, 3);
  const java = abrir();
  buscar(java);
  expect(await java.findAllByRole('link', { name: /^Ver y aplicar/ })).toHaveLength(10);
  expect(java.getByRole('status').textContent).toBe('12 vacantes con «Java». Hay más en Get on Board: afina la búsqueda.');
  fireEvent.click(java.getByRole('button', { name: 'Ver las otras 2' }));
  expect(java.getAllByRole('link', { name: /^Ver y aplicar/ })).toHaveLength(12);
  expect(java.queryByRole('button', { name: /^Ver las otras/ })).toBeNull();
});

it('si Get on Board no contesta, no dice que no haya vacantes', async () => {
  responder(0, 1, 500);
  const java = abrir();
  buscar(java);
  expect(await java.findByText('Get on Board no ha contestado. Prueba otra vez en un rato.')).toBeTruthy();
});
