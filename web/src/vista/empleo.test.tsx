import { cleanup, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { sello } from '../dominio/formacion';
import { App } from './App';
import { almacenCon, contenidoReal as contenido, prepararNavegador } from './entorno.test.util';

prepararNavegador();

function abrir(hash: string, hechas: string[] = []) {
  cleanup();
  window.location.hash = hash;
  render(<App contenido={contenido} almacen={almacenCon([], hechas)} />);
}

it('la portada lleva a los puestos', () => {
  abrir('#/');
  expect(screen.getByRole('link', { name: 'Puestos' }).getAttribute('href')).toBe('#/empleo');
  expect(screen.getByRole('link', { name: /Prepárate para un puesto/ }).getAttribute('href')).toBe('#/empleo');
});

it('cada puesto dice qué piden, qué llevas, qué falta aquí y qué buscar', () => {
  abrir('#/empleo', [sello('java-objetos')]);
  const java = within(screen.getByRole('heading', { level: 2, name: 'Backend con Java' }).closest('.puesto') as HTMLElement);
  expect(java.getByRole('heading', { level: 4, name: /^Spring Boot/ })).toBeTruthy();
  expect(java.getByRole('link', { name: 'Java · Objetos, hecho' }).getAttribute('href')).toBe('#/formacion/java');
  expect(java.getByRole('link', { name: /^Sigue por:/ })).toBeTruthy();
  expect(java.getByText(/Kubernetes/)).toBeTruthy();
  expect(java.getByText('Java Spring Boot')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Get on Board' }).getAttribute('href')).toBe('https://www.getonbrd.com');
});

it('se ve un puesto cada vez, y cada uno tiene su dirección', () => {
  abrir('#/empleo');
  const puestos = within(screen.getByRole('navigation', { name: 'Puestos' }));
  expect(puestos.getAllByRole('link')).toHaveLength(5);
  expect(puestos.getByRole('link', { name: 'Backend con Java' }).getAttribute('aria-current')).toBe('page');
  expect(puestos.getByRole('link', { name: 'Frontend' }).getAttribute('href')).toBe('#/empleo/frontend');
  abrir('#/empleo/frontend');
  expect(screen.getByRole('heading', { level: 2, name: 'Frontend' })).toBeTruthy();
  expect(screen.queryByRole('heading', { level: 2, name: 'Backend con Java' })).toBeNull();
  abrir('#/empleo/nada');
  expect(screen.getByRole('heading', { name: 'Ese puesto no existe' })).toBeTruthy();
});

it('de los pasos solo se abre el que toca', () => {
  abrir('#/empleo', [sello('git-guardar'), sello('git-ramas'), sello('git-equipo')]);
  const abiertos = [...document.querySelectorAll('.puesto details[open] h4')].map((h) => h.textContent);
  expect(abiertos).toEqual(['Java']);
});

it('sin datos de empleo, lo dice', () => {
  cleanup();
  window.location.hash = '#/empleo';
  render(<App contenido={{ ...contenido, empleo: undefined }} almacen={almacenCon([])} />);
  expect(screen.getByRole('heading', { name: 'Aún no hay datos de ofertas' })).toBeTruthy();
});

it('el contenido real trae los cinco puestos, y todos tienen pasos', () => {
  const puestos = contenido.empleo?.puestos ?? [];
  expect(puestos.map((p) => p.id)).toEqual(['backend-java', 'fullstack', 'frontend', 'devops', 'ia']);
  for (const puesto of puestos) expect(puesto.pasos.length, puesto.id).toBeGreaterThan(0);
});
