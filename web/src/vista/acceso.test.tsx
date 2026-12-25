import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { crearAlmacen } from '../borde/almacen';
import { abrirPlano } from '../borde/escena';
import { App } from './App';
import { contenido, prepararNavegador } from './entorno.test.util';

vi.mock('../borde/escena', () => ({ abrirMaqueta: vi.fn(() => Promise.reject(new Error('sin 3D'))), abrirPlano: vi.fn(() => Promise.reject(new Error('sin 3D'))) }));
prepararNavegador();

function abrir(hash: string) {
  cleanup();
  window.location.hash = hash;
  render(<App contenido={contenido} almacen={crearAlmacen(localStorage)} />);
  return userEvent.setup();
}
const campo = () => screen.getByLabelText('Código de acceso');
const cerradas = () => contenido.etapas.length - screen.queryAllByText(/^En obra: \d+ de/).length;

it('el código abre todas las etapas sin dar nada por hecho, y sigue así al volver', async () => {
  await abrir('#/ciudad').type(campo(), '1998');
  expect(cerradas()).toBe(0);
  expect(screen.getAllByText(/^En obra: 0 de/)).toHaveLength(contenido.etapas.length);
  expect(crearAlmacen(localStorage).leer()).toEqual([]);
  expect(screen.getByText(/Todas las etapas están abiertas/)).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cerrar otra vez las etapas' }));
  await vi.waitFor(() => { expect(vi.mocked(abrirPlano).mock.lastCall?.[3].abierto).toBe(true); });

  abrir('#/etapa/arquitectura-operar/leccion');
  expect(screen.queryByRole('heading', { name: 'Esta etapa sigue cerrada' })).toBeNull();
  abrir('#/ciudad/arquitectura-operar');
  expect(screen.getByRole('heading', { name: 'La torre de control' })).toBeTruthy();
});

it('el sol no dice para qué es, y lo que se escribe no se lee', () => {
  abrir('#/ciudad');
  expect(campo().getAttribute('type')).toBe('password');
  expect(campo().getAttribute('placeholder')).toBeNull();
});

it('un código equivocado lo dice, deja el campo listo y no abre nada', async () => {
  const usuario = abrir('#/ciudad');
  await usuario.type(campo(), '1234');
  expect(screen.getByText('Ese código no abre nada.')).toBeTruthy();
  expect(cerradas()).toBeGreaterThan(0);
  await usuario.type(campo(), '1');
  expect(screen.queryByText('Ese código no abre nada.')).toBeNull();
  await usuario.type(campo(), '998');
  expect(cerradas()).toBe(0);
});

it('se puede volver al orden normal', async () => {
  const usuario = abrir('#/ciudad');
  await usuario.type(campo(), '1998');
  await usuario.click(screen.getByRole('button', { name: 'Cerrar otra vez las etapas' }));
  expect(cerradas()).toBeGreaterThan(0);
  expect(document.activeElement).toBe(campo());
  abrir('#/ciudad');
  expect(cerradas()).toBeGreaterThan(0);
});
