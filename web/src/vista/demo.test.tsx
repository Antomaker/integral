// @vitest-environment-options { "url": "https://antomaker.github.io/integral/" }
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { crearAlmacen } from '../borde/almacen';
import { App } from './App';
import './Editor'; // ya cargado: lo que tarde en compilarse no es lo que se prueba
import { contenido, prepararNavegador } from './entorno.test.util';

prepararNavegador();

it('en la demo, un reto se lee y se escribe, pero dice dónde se ejecuta', async () => {
  vi.stubGlobal('fetch', vi.fn());
  window.location.hash = '#/etapa/java-producto/java-reto-producto';
  render(<App contenido={contenido} almacen={crearAlmacen(localStorage)} />);
  expect(await screen.findByRole('textbox', { name: 'Tu código' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Probar mi código' })).toBeNull();
  expect(screen.getByText(/no ejecuta código/)).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Descarga Integral' }).getAttribute('href')).toBe('https://github.com/Antomaker/integral#probarlo');
});
