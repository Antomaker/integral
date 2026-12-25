import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { DURACION_INTRO, ESCENAS } from '../dominio/intro';
import { App } from './App';
import { almacenCon, contenidoReal as contenido, prepararNavegador } from './entorno.test.util';

vi.mock('../borde/escena', () => ({ abrirMaqueta: vi.fn(() => Promise.reject(new Error('sin 3D'))) }));
prepararNavegador();
beforeEach(() => {
  localStorage.removeItem('integral:intro');
  HTMLMediaElement.prototype.play = vi.fn(function (this: HTMLMediaElement) { fireEvent.play(this); return Promise.resolve(); });
  HTMLMediaElement.prototype.pause = vi.fn(function (this: HTMLMediaElement) { fireEvent.pause(this); });
});

function abrir(hash = '#/') {
  cleanup();
  window.location.hash = hash;
  render(<App contenido={contenido} almacen={almacenCon([])} />);
  return userEvent.setup();
}
const video = () => document.querySelector('video');
function ponerEn(segundo: number) {
  const v = video();
  if (!v) throw new Error('No hay vídeo');
  v.currentTime = segundo;
  fireEvent.timeUpdate(v);
}
const portada = () => screen.queryByRole('heading', { name: 'Elige qué aprender' });

it('la primera vez cuenta la historia, y al acabar se entra en la app', async () => {
  const usuario = abrir();
  expect(portada()).toBeNull();
  expect(screen.getByRole('status').textContent).toBe('La ciudad vivía en paz.');
  ponerEn(6);
  expect(screen.getByRole('status').textContent).toBe('Hasta que un sismo la destruyó.');
  ponerEn(DURACION_INTRO);
  await usuario.click(screen.getByRole('button', { name: 'Empezar' }));
  expect(portada()).toBeTruthy();
  abrir();
  expect(portada()).toBeTruthy();
});
it('se puede saltar, parar y volver a ver', async () => {
  const usuario = abrir();
  if (video()) fireEvent.play(video() as HTMLVideoElement);
  await usuario.click(screen.getByRole('button', { name: 'Pausar' }));
  await usuario.click(screen.getByRole('button', { name: 'Seguir' }));
  expect(screen.getByRole('button', { name: 'Pausar' })).toBeTruthy();
  await usuario.click(screen.getByRole('button', { name: 'Saltar' }));
  expect(portada()).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Ver la historia de la ciudad' }).getAttribute('href')).toBe('#/intro');
  const otra = abrir('#/intro');
  await otra.click(screen.getByRole('button', { name: 'Saltar' }));
  expect(window.location.hash).toBe('#/');
});
it('una dirección concreta se abre sin intro', () => {
  abrir('#/tienda');
  expect(video()).toBeNull();
});
it('con movimiento reducido, o si el vídeo no carga, la historia se lee', () => {
  abrir();
  fireEvent.error(video() as HTMLVideoElement);
  expect(video()).toBeNull();
  for (const { texto } of ESCENAS) expect(screen.getByText(texto)).toBeTruthy();
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  abrir();
  expect(video()).toBeNull();
  expect(screen.getByRole('button', { name: 'Empezar' })).toBeTruthy();
});
