import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import * as escena from '../borde/escena';
import { App } from './App';
import { almacenCon, contenido, prepararNavegador } from './entorno.test.util';

vi.mock('../borde/escena', () => ({ abrirMaqueta: vi.fn(), abrirPlano: vi.fn() }));
prepararNavegador();


function abrir(hash: string, completas: string[] = [], sueltas: string[] = []) {
  const maqueta = { construir: vi.fn(), mostrar: vi.fn(), destruir: vi.fn() };
  vi.mocked(escena.abrirMaqueta).mockReset().mockResolvedValue(maqueta);
  vi.mocked(escena.abrirPlano).mockReset().mockResolvedValue({ destruir: maqueta.destruir });
  window.location.hash = hash;
  render(<App contenido={contenido} almacen={almacenCon(completas, sueltas)} />);
  return { maqueta, usuario: userEvent.setup() };
}

it('la ciudad dice qué tecnologías dominas y qué edificios de la tienda están abiertos', async () => {
  abrir('#/ciudad', ['java-producto'], ['escudo-docker-contenedores', 'escudo-docker-redes']);
  const tecnologias = within(screen.getByRole('list', { name: 'Tecnologías' }));
  const docker = tecnologias.getByRole('heading', { name: 'Docker' }).closest('details') as HTMLElement;
  expect(docker.querySelector('summary small')?.textContent).toBe('2 de 4 plantas');
  expect([...docker.querySelectorAll('ol li.dominada')].map((li) => li.textContent)).toEqual(['Contenedores ✓', expect.stringContaining('✓')]);
  expect(docker.querySelector('a')?.getAttribute('href')).toBe('#/formacion/docker');
  const tienda = within(screen.getByRole('list', { name: 'La tienda' }));
  expect(tienda.getByRole('link', { name: 'La torre de productos' }).getAttribute('href')).toBe('#/ciudad/java-producto');
  expect(tienda.getAllByRole('listitem').map((li) => li.querySelector('small')?.textContent).slice(0, 2)).toEqual(['Levantado', 'En obra: 0 de 9']);
  expect(screen.queryByText('La puerta de la API')).toBeNull();
  await waitFor(() => { expect(escena.abrirPlano).toHaveBeenCalledOnce(); });
  const colocados = vi.mocked(escena.abrirPlano).mock.calls[0]?.[1] ?? [];
  expect(colocados.find((c) => c.rotulo === 'Docker')).toMatchObject({ url: expect.stringContaining('docker/torre') as string, obra: { levantadas: 2, enObra: false } });
  expect(colocados.find((c) => c.id === '#/ciudad/datos-producto')).toMatchObject({ url: expect.stringContaining('obra') as string, rotulo: undefined });
});

it('en la ciudad solo está lo que se elige estudiar, y se puede añadir más', async () => {
  const { usuario } = abrir('#/');
  const boton = screen.getByRole('button', { name: 'Estudiar React' });
  expect(boton.getAttribute('aria-pressed')).toBe('false');
  await usuario.click(boton);
  expect(boton.getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('link', { name: /^Empezar: React · / })).toBeTruthy();
  cleanup();
  abrir('#/ciudad');
  expect(within(screen.getByRole('list', { name: 'Tecnologías' })).getAllByRole('heading').map((h) => h.textContent)).toEqual(['React']);
  expect(screen.getByRole('link', { name: 'Añadir una tecnología' }).getAttribute('href')).toBe('#/');
  await waitFor(() => { expect(escena.abrirPlano).toHaveBeenCalled(); });
  expect(vi.mocked(escena.abrirPlano).mock.lastCall?.[1].at(-1)).toMatchObject({ id: '#/', rotulo: '+ Añadir' });
  cleanup();
  const segunda = abrir('#/');
  await segunda.usuario.click(screen.getByRole('button', { name: 'Estudiar React' }));
  expect(screen.getByRole('link', { name: /^Empezar: Java · / })).toBeTruthy();
});

it('pulsar en la ciudad lleva a la tecnología o al edificio; la calle no hace nada', async () => {
  abrir('#/ciudad', ['java-producto'], ['escudo-algoritmos-grafos']);
  await waitFor(() => { expect(escena.abrirPlano).toHaveBeenCalled(); });
  const [, colocados, elegir] = vi.mocked(escena.abrirPlano).mock.calls[0] ?? [];
  const pulsar = (rotulo: string) => { elegir?.(colocados?.find((c) => c.rotulo === rotulo)?.id ?? ''); };
  pulsar('ninguno');
  expect(window.location.hash).toBe('#/ciudad');
  pulsar('Algoritmos');
  expect(window.location.hash).toBe('#/formacion/algoritmos');
  elegir?.('#/ciudad/java-producto');
  expect(window.location.hash).toBe('#/ciudad/java-producto');
});

it('cada paso enseña su texto y lanza su animación', async () => {
  const { maqueta, usuario } = abrir('#/ciudad/java-producto');
  await waitFor(() => { expect(maqueta.mostrar).toHaveBeenLastCalledWith('paso-1', expect.objectContaining({ 'r-constructor': 'Constructor' })); });
  expect(screen.getByRole('heading', { name: 'Llegan los datos' })).toBeTruthy();
  await usuario.click(screen.getByRole('button', { name: 'Siguiente' }));
  expect(screen.getByText('Paso 2 de 4')).toBeTruthy();
  expect(maqueta.mostrar).toHaveBeenLastCalledWith('paso-2', expect.anything());
  await usuario.click(screen.getByRole('button', { name: 'Repetir' }));
  expect(maqueta.mostrar).toHaveBeenCalledTimes(3);
  expect(maqueta.mostrar).toHaveBeenLastCalledWith('paso-2', expect.anything());
  expect(screen.getByRole('heading', { name: 'Lo que cedes' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Constructores, en el tutorial de Java' })).toBeTruthy();
  cleanup();
  expect(maqueta.destruir).toHaveBeenCalledOnce();
});

it('sin 3D los pasos se siguen leyendo', async () => {
  vi.mocked(escena.abrirMaqueta).mockReset();
  const { usuario } = abrir('#/tienda');
  vi.mocked(escena.abrirMaqueta).mockRejectedValue(new Error('sin WebGL'));
  window.location.hash = '#/ciudad/java-producto';
  expect(await screen.findByText(/no puede dibujar en 3D/)).toBeTruthy();
  await usuario.click(screen.getByRole('button', { name: 'Siguiente' }));
  expect(screen.getByRole('heading', { name: 'El constructor comprueba' })).toBeTruthy();
});

it('salir antes de que cargue no deja la escena abierta', async () => {
  const { maqueta } = abrir('#/ciudad/java-producto');
  cleanup();
  await waitFor(() => { expect(maqueta.destruir).toHaveBeenCalledOnce(); });
  expect(maqueta.mostrar).not.toHaveBeenCalled();
});

it.each([['arquitectura-peticion', 'Este edificio sigue cerrado'], ['otra', 'Ese edificio no existe']])('la pieza «%s»: %s', (id, titulo) => {
  abrir(`#/ciudad/${id}`);
  expect(screen.getByRole('heading', { name: titulo })).toBeTruthy();
});

it('la lección anima un paso, junto a su texto, solo cuando se pulsa su botón', async () => {
  const { maqueta, usuario } = abrir('#/etapa/java-producto/java-leccion-getset');
  const tercero = within(await screen.findByRole('region', { name: 'Paso 3 de 4' }));
  expect(escena.abrirMaqueta).not.toHaveBeenCalled();
  await usuario.click(tercero.getByRole('button', { name: 'Ver este paso' }));
  await waitFor(() => { expect(maqueta.mostrar).toHaveBeenCalledExactlyOnceWith('paso-3', expect.anything()); });
  expect(document.activeElement).toBe(tercero.getByRole('button', { name: 'Ver otra vez' }));
  await usuario.click(tercero.getByRole('button', { name: 'Ver otra vez' }));
  expect(maqueta.mostrar).toHaveBeenCalledTimes(2);
  expect(escena.abrirMaqueta).toHaveBeenCalledOnce();
  expect(screen.getAllByRole('button', { name: 'Ver este paso' })).toHaveLength(1);
  expect(screen.getByRole('link', { name: /documentación oficial/ }).getAttribute('href')).toBe('#/ciudad/java-producto');
});

it('al responder una pregunta se puede ver el paso que la explica', async () => {
  const { maqueta, usuario } = abrir('#/etapa/java-producto/java-private');
  expect(escena.abrirMaqueta).not.toHaveBeenCalled();
  await usuario.click(screen.getByRole('button', { name: /Para controlar el acceso/ }));
  await usuario.click(screen.getByRole('button', { name: 'Lo sé' }));
  await usuario.click(screen.getByRole('button', { name: 'Ver este paso' }));
  await waitFor(() => { expect(maqueta.mostrar).toHaveBeenCalledExactlyOnceWith('paso-4', expect.anything()); });
});

it('terminar la etapa lleva a lo levantado', () => {
  abrir('#/etapa/java-producto/java-reto-producto', ['java-producto']);
  expect(screen.getByRole('link', { name: 'Ver lo que has levantado' }).getAttribute('href')).toBe('#/ciudad');
  cleanup();
  abrir('#/etapa/java-producto/java-reto-producto');
  expect(screen.getByRole('link', { name: 'Volver al mapa' })).toBeTruthy();
});
