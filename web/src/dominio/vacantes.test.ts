import { expect, it } from 'vitest';
import { leerVacantes } from './vacantes';

const oferta = (id: string, atributos: object = {}, enlace = `https://www.getonbrd.com/jobs/${id}`) => ({
  id,
  links: { public_url: enlace },
  attributes: {
    title: `Vacante ${id}`, published_at: 1797864727, remote: false, countries: ['Chile'], min_salary: null, max_salary: null,
    seniority: { data: { id: 4 } }, company: { data: { attributes: { name: 'Acme', web: 'http://www.acme.com/empleo' } } }, ...atributos,
  },
});
const leer = (ofertas: unknown[], total = 1) => leerVacantes({ data: ofertas, meta: { total_pages: total } });
const unica = (atributos: object, enlace?: string) => leer([oferta('a', atributos, enlace)]).vacantes[0];

it('de cada vacante saca lo que hace falta para decidir y dónde se aplica', () => {
  expect(unica({ min_salary: 2000, max_salary: 3000 })).toEqual({
    id: 'a', titulo: 'Vacante a', empresa: 'Acme', nivel: 'Senior', deEntrada: false, remoto: false, lugar: 'Chile', publicada: '2026-12-21T14:52:07.000Z',
    sueldo: { minimo: 2000, maximo: 3000 },
    aplicar: { enlace: 'https://www.getonbrd.com/jobs/a', dominio: 'www.getonbrd.com' },
    web: { enlace: 'http://www.acme.com/empleo', dominio: 'www.acme.com' },
  });
});

it.each([[1, 'Sin experiencia', true], [2, 'Junior', true], [3, 'Semi Senior', false], [5, 'Expert', false], [99, 'Nivel sin indicar', false]])('nivel %i: %s', (id, nivel, deEntrada) => {
  expect(unica({ seniority: { data: { id } } })).toMatchObject({ nivel, deEntrada });
});

it('dice si es remota, y si lo es solo desde ciertos países', () => {
  expect(unica({ remote: true, remote_modality: 'fully_remote' })).toMatchObject({ remoto: true, lugar: 'Remoto' });
  expect(unica({ remote: true, remote_modality: 'remote_local' })?.lugar).toBe('Remoto, solo desde ciertos países');
  expect(unica({ countries: ['Chile', 'Uruguay'] })?.lugar).toBe('Chile, Uruguay');
  expect(unica({ countries: [] })?.lugar).toBe('Lugar sin indicar');
});

it('lo que la oferta no dice se queda sin poner', () => {
  const vacante = unica({ min_salary: 2000, company: undefined, seniority: { data: null } });
  expect(vacante).toMatchObject({ empresa: 'Empresa sin indicar', nivel: 'Nivel sin indicar', sueldo: undefined, web: undefined });
  expect(unica({ company: { data: { attributes: { name: 'Acme', web: 'javascript:alert(1)' } } } })).toMatchObject({ empresa: 'Acme', web: undefined });
});

it('descarta la que no se puede enlazar con seguridad, sin perder las demás', () => {
  const { vacantes } = leer([oferta('mala', {}, 'javascript:alert(1)'), oferta('http', {}, 'http://www.getonbrd.com/x'), { id: 'rota' }, oferta('buena')]);
  expect(vacantes.map((v) => v.id)).toEqual(['buena']);
});

it.each(['xhttps', 'httpsx', 'ftp'])('no enlaza una dirección %s:', (protocolo) => {
  expect(leer([oferta('a', {}, `${protocolo}://www.getonbrd.com/a`)]).vacantes).toEqual([]);
  expect(unica({ company: { data: { attributes: { name: 'Acme', web: `${protocolo}://acme.com` } } } })).toMatchObject({ empresa: 'Acme', web: undefined });
});

it('primero las de entrada, después las remotas, y dentro de cada grupo el orden de la búsqueda', () => {
  const entrada = { seniority: { data: { id: 2 } } };
  const { vacantes } = leer([oferta('a'), oferta('b', { remote: true }), oferta('c', entrada), oferta('d'), oferta('e', { ...entrada, remote: true })]);
  expect(vacantes.map((v) => v.id)).toEqual(['e', 'c', 'b', 'a', 'd']);
});

it('avisa si la búsqueda tenía más páginas', () => {
  expect(leer([], 1)).toEqual({ vacantes: [], hayMas: false });
  expect(leer([], 2).hayMas).toBe(true);
});

it('una respuesta con otra forma es un error, no «cero vacantes»', () => {
  expect(() => leerVacantes({ error: 'x' })).toThrow();
});
