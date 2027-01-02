import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { crearAlmacen } from '../borde/almacen';
import type { Intento } from '../dominio/progreso';
import { App } from './App';
import { contenido, preguntaEnPantalla, prepararNavegador } from './entorno.test.util';

const ayer = new Date(Date.now() - 86_400_000 * 2).toISOString();

prepararNavegador();

function abrir(hash: string, intentos: Intento[] = []) {
  const almacen = crearAlmacen(localStorage);
  almacen.guardar(intentos);
  window.location.hash = hash;
  render(<App contenido={contenido} almacen={almacen} />);
  return { almacen, usuario: userEvent.setup({ advanceTimers: (ms) => { if (vi.isFakeTimers()) vi.advanceTimersByTime(ms); } }) };
}
const fallo = (actividad: string): Intento => ({ id: `viejo-${actividad}`, actividad, fecha: ayer, acierto: false });
const opciones = () => within(screen.getByRole('group', { name: 'Opciones' })).getAllByRole('button');
const enPantalla = () => preguntaEnPantalla(opciones().map((b) => b.textContent));
const pulsar = async (usuario: ReturnType<typeof userEvent.setup>, texto: string) => {
  const boton = opciones().find((b) => b.textContent === texto);
  if (boton) await usuario.click(boton);
};

it('la cabecera dice cuántos conceptos tocan y lleva al repaso', () => {
  abrir('', [fallo('ex-31'), fallo('ex-81')]);
  expect(screen.getByRole('link', { name: 'Repaso, 2 pendientes' }).getAttribute('href')).toBe('#/repaso');
});

it('el repaso enseña cada banco con lo visto y su simulacro', () => {
  abrir('#/repaso', [fallo('ex-31')]);
  const java = screen.getByRole('heading', { name: 'Java' }).parentElement as HTMLElement;
  expect(java.textContent).toContain('1 de 196');
  expect(within(java).getByRole('link', { name: 'Practicar Java' }).getAttribute('href')).toBe('#/practica/java');
  expect(within(java).getByRole('link', { name: /Simulacro de Java/ }).getAttribute('href')).toBe('#/simulacro/java');
  expect(screen.queryByRole('link', { name: /Simulacro de Scraping/ })).toBeNull();
  expect(screen.getByRole('link', { name: 'Empezar repaso' }).getAttribute('href')).toBe('#/hoy');
});

it('el repaso de hoy trae la pregunta fallada y termina al saberla', async () => {
  const { almacen, usuario } = abrir('#/hoy', [fallo('ex-31')]);
  const { pregunta, correcta } = enPantalla();
  expect(pregunta.id).toBe('ex-31');
  await pulsar(usuario, correcta);
  await usuario.click(screen.getByRole('button', { name: 'Lo sé' }));
  expect(almacen.leer().at(-1)).toMatchObject({ actividad: 'ex-31', acierto: true, confianza: 'seguro' });
  expect(screen.getByRole('link', { name: 'Documentación oficial: Colecciones' }).getAttribute('href')).toMatch(/^https:/);
  await usuario.click(screen.getByRole('button', { name: 'Siguiente pregunta' }));
  expect(screen.getByText(/Nada pendiente/)).toBeTruthy();
});

it('en la práctica, fallar devuelve el concepto enseguida y el foco va a la pregunta nueva', async () => {
  const { usuario } = abrir('#/practica/sql');
  const { pregunta, falsa } = enPantalla();
  await pulsar(usuario, falsa);
  await usuario.click(screen.getByRole('button', { name: 'Lo sé' }));
  expect(screen.queryByRole('button', { name: 'Intentar otra vez' })).toBeNull();
  await usuario.click(screen.getByRole('button', { name: 'Siguiente pregunta' }));
  expect(enPantalla().pregunta.id).toBe(pregunta.id);
  expect(document.activeElement?.contains(screen.getByRole('group', { name: 'Opciones' }))).toBe(true);
});

it('practicar trae preguntas nuevas aunque nada esté pendiente', async () => {
  const banco = contenido.bancos.find((b) => b.id === 'sql')?.preguntas ?? [];
  const sabidas = banco.slice(6).map((p): Intento => ({ id: `viejo-${p.id}`, actividad: p.id, fecha: new Date().toISOString(), acierto: true }));
  const { usuario } = abrir('#/practica/sql', sabidas);
  const vistas = new Set<string>();
  for (let i = 0; i < 6; i++) {
    const { pregunta, correcta } = enPantalla();
    vistas.add(pregunta.id);
    await pulsar(usuario, correcta);
    await usuario.click(screen.getByRole('button', { name: 'Lo sé' }));
    await usuario.click(screen.getByRole('button', { name: 'Siguiente pregunta' }));
  }
  expect(vistas.size).toBe(6);
  expect(screen.getByText(/Ya has respondido todas/)).toBeTruthy();
});

it('un banco que no existe se explica', () => {
  abrir('#/simulacro/scraping');
  expect(screen.getByRole('heading', { name: 'Ese banco no existe' })).toBeTruthy();
});

it('el simulacro no da pistas, se puede seguir tras recargar y manda lo fallado al repaso', async () => {
  const { almacen, usuario } = abrir('#/simulacro/java');
  await usuario.click(screen.getByRole('button', { name: 'Empezar' }));
  const primera = enPantalla();
  await pulsar(usuario, primera.correcta);
  expect(screen.queryByText(/Correcta/)).toBeNull();
  await usuario.click(screen.getByRole('button', { name: 'Siguiente' }));
  await pulsar(usuario, enPantalla().falsa);

  cleanup();
  render(<App contenido={contenido} almacen={almacen} />);
  expect(screen.getByText('Pregunta 1 de 22')).toBeTruthy();
  expect(opciones().find((b) => b.getAttribute('aria-pressed') === 'true')?.textContent).toBe(primera.correcta);

  await usuario.click(screen.getByRole('button', { name: 'Entregar, 20 sin responder' }));
  expect(screen.getByRole('heading', { name: '1 de 22' })).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: '1 de 22' }));
  expect(almacen.leer()).toHaveLength(22);
  expect(screen.getAllByText('La dejaste en blanco.')).toHaveLength(20);

  cleanup();
  render(<App contenido={contenido} almacen={almacen} />);
  expect(screen.getByRole('button', { name: 'Empezar' })).toBeTruthy();
});

it('en el simulacro se vuelve atrás y se salta a lo que falta', async () => {
  const { usuario } = abrir('#/simulacro/spring');
  await usuario.click(screen.getByRole('button', { name: 'Empezar' }));
  await pulsar(usuario, enPantalla().correcta);
  expect(screen.getByRole('button', { name: 'Anterior' }).getAttribute('aria-disabled')).toBe('true');
  for (let i = 0; i < 19; i++) await usuario.click(screen.getByRole('button', { name: 'Siguiente' }));
  expect(screen.getByText('Pregunta 20 de 20')).toBeTruthy();
  await usuario.click(screen.getByRole('button', { name: 'Ir a la primera sin responder' }));
  expect(screen.getByText('Pregunta 2 de 20')).toBeTruthy();
  await usuario.click(screen.getByRole('button', { name: 'Anterior' }));
  expect(screen.getByText('Pregunta 1 de 20')).toBeTruthy();
});

it('al acabar el tiempo se entrega solo, una vez', () => {
  vi.useFakeTimers({ now: new Date('2026-12-10T10:00:00Z') });
  const { almacen } = abrir('#/simulacro/java');
  act(() => { screen.getByRole('button', { name: 'Empezar' }).click(); });
  expect(screen.getByText('25:00')).toBeTruthy();
  act(() => { vi.advanceTimersByTime(65_000); });
  expect(screen.getByText('23:55')).toBeTruthy();
  act(() => { vi.advanceTimersByTime(24 * 60_000); });
  expect(screen.getByRole('heading', { name: '0 de 22' })).toBeTruthy();
  expect(almacen.leer()).toHaveLength(22);
  expect(almacen.leer()[0]?.fecha).toBe('2026-12-10T10:25:00.000Z');
});
