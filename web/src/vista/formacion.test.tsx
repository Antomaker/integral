import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { abrirMaqueta } from '../borde/escena';
import { modeloComun } from '../borde/modelos';
import { sello } from '../dominio/formacion';
import { ANIMO, FIN } from '../dominio/personaje';
import { App } from './App';
import { almacenCon, contenidoReal as contenido, preguntaEnPantalla, prepararNavegador } from './entorno.test.util';

vi.mock('../borde/escena', () => ({ abrirMaqueta: vi.fn(() => Promise.reject(new Error('sin 3D'))) }));
prepararNavegador();

const tramos = contenido.formaciones.flatMap((f) => f.tramos);
const practicar = (tramo: string) => tramos.find((t) => t.id === tramo)?.temas.flatMap((t) => t.preguntas.slice(0, 5).map((p) => p.id)) ?? [];

function abrir(hash: string, hechas: string[] = []) {
  cleanup();
  window.location.hash = hash;
  const almacen = almacenCon([], hechas);
  render(<App contenido={contenido} almacen={almacen} />);
  return { almacen, usuario: userEvent.setup() };
}
const tarjeta = (titulo: string) => screen.getByRole('heading', { name: titulo }).closest('.casilla') as HTMLElement;
const opciones = () => within(screen.getByRole('group', { name: 'Opciones' })).getAllByRole('button');

/** Responde la pregunta en pantalla, bien o mal. */
async function responder(usuario: ReturnType<typeof userEvent.setup>, bien: boolean) {
  const { correcta, falsa } = preguntaEnPantalla(opciones().map((b) => b.textContent));
  const boton = opciones().find((b) => b.textContent === (bien ? correcta : falsa));
  if (boton) await usuario.click(boton);
}

it('se empieza eligiendo tecnología, y la tienda es el desafío final', () => {
  abrir('#/', [sello('java-objetos')]);
  expect(within(tarjeta('Java')).getByText('1 de 6 escudos')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Spring Boot' }).getAttribute('href')).toBe('#/formacion/spring');
  expect(screen.getByRole('link', { name: 'MongoDB' }).getAttribute('href')).toBe('#/formacion/mongodb');
  expect(screen.getByRole('link', { name: /Desafío final.*0 de 20 etapas/ }).getAttribute('href')).toBe('#/tienda');
});

it('la portada agrupa las tecnologías y dice por dónde seguir', () => {
  abrir('#/');
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Java · Objetos', 'Backend', 'Frontend', 'Herramientas', 'Entrevista técnica', 'Ponlo a prueba']);
  expect(screen.getByRole('link', { name: 'Empezar: Java · Objetos' }).getAttribute('href')).toBe('#/formacion/java');
  abrir('#/', [sello('java-objetos'), ...practicar('docker-contenedores')]);
  expect(screen.getByRole('link', { name: 'Seguir: Docker · Contenedores' }).getAttribute('href')).toBe('#/formacion/docker');
});

it('la portada invita a aprender en nombre de quien la creó', () => {
  abrir('#/');
  const autor = screen.getByRole('link', { name: 'Antonio De Lavalle' });
  expect(autor.getAttribute('href')).toBe('https://github.com/Antomaker');
  expect(autor.closest('p')?.textContent).toBe('Soy Antonio De Lavalle y creé Integral para que aprendas construyendo. ¿Empezamos?');
});

it('el constructor clava en la portada el cartel de quien creó la app', async () => {
  const mostrar = vi.fn();
  vi.mocked(abrirMaqueta).mockResolvedValueOnce({ construir: vi.fn(), mostrar, destruir: vi.fn() });
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private readonly avisar: (c: { isIntersecting: boolean }[]) => void) {}
    observe = (sitio: Element) => { if (sitio.closest('.invitacion')) this.avisar([{ isIntersecting: true }]); };
    disconnect = vi.fn();
  });
  abrir('#/');
  await waitFor(() => expect(mostrar).toHaveBeenCalledWith('invitar', {}));
  expect(vi.mocked(abrirMaqueta).mock.calls.at(-1)?.[1]).toBe(modeloComun('cartel'));
});

it('del camino solo se abre el tramo que toca', () => {
  abrir('#/formacion/java', [sello('java-objetos')]);
  expect([...document.querySelectorAll('.parada details[open] h2')].map((h) => h.textContent)).toEqual(['Familias de clases']);
});

it('el camino dice qué has practicado, qué escudos tienes y quién los pide', () => {
  abrir('#/formacion/java', [...practicar('java-familias'), 'ex-31', sello('java-objetos')]);
  expect(within(tarjeta('Objetos')).getByText(/Escudo ganado/)).toBeTruthy();
  expect(within(tarjeta('Objetos')).getByText('La tienda lo pide en «Un producto que se protege solo».')).toBeTruthy();
  expect(within(tarjeta('Familias de clases')).getAllByText('✓ practicado')).toHaveLength(4);
  expect(within(tarjeta('Familias de clases')).getByRole('link', { name: 'Examen: Familias de clases' }).getAttribute('href')).toBe('#/examen/java-familias');
  expect(within(tarjeta('Colecciones y flujos')).queryByRole('link', { name: /Examen/ })).toBeNull();
  expect(within(tarjeta('Escritorio con Swing')).getByText(/^Optativo/)).toBeTruthy();
  expect(screen.getAllByRole('link', { name: /^Escudo: / })).toHaveLength(3);
  expect(within(document.querySelector('.caminante') as HTMLElement).getByRole('status').textContent).toBe('Te toca el examen de «Familias de clases».');
});

it('un tema se lee, se practica hasta cinco aciertos y lleva al siguiente', async () => {
  abrir('#/tema/java/clases');
  expect(screen.getByRole('heading', { level: 1, name: 'Clases y objetos' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Practicar: 0 de 5' }).getAttribute('href')).toBe('#/practicar/java/clases');

  const { usuario } = abrir('#/practicar/java/clases');
  for (const bien of [false, true, true, true, true, true]) {
    await responder(usuario, bien);
    await usuario.click(screen.getByRole('button', { name: 'Lo sé' }));
    await usuario.click(screen.getByRole('button', { name: 'Siguiente pregunta' }));
  }
  expect(screen.getByText(/Tema practicado/)).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Siguiente: Constructores' }).getAttribute('href')).toBe('#/tema/java/constructores');
});

it('practicado el último tema, toca el examen', () => {
  abrir('#/tema/java/clases', practicar('java-objetos'));
  expect(screen.getByRole('link', { name: 'Ir al examen: Objetos' }).getAttribute('href')).toBe('#/examen/java-objetos');
});

it('sin practicar, el examen dice qué falta', () => {
  abrir('#/examen/mongodb-consultas');
  expect(screen.getByText(/El examen se abre cuando/)).toBeTruthy();
  expect(within(screen.getByRole('main')).getAllByRole('listitem')).toHaveLength(2);
});

it.each([[8, 'Escudo ganado', true], [7, 'Todavía no', false]])('con %i de 10: %s', async (bien, texto, gana) => {
  const { almacen, usuario } = abrir('#/examen/java-familias', practicar('java-familias'));
  await usuario.click(screen.getByRole('button', { name: /^Empezar/ }));
  for (let i = 0; i < 10; i += 1) {
    await responder(usuario, i < bien);
    const seguir = screen.queryByRole('button', { name: /^Siguiente/ });
    if (seguir) await usuario.click(seguir);
  }
  await usuario.click(screen.getByRole('button', { name: /^Entregar/ }));
  expect(screen.getAllByText(new RegExp(texto)).length).toBeGreaterThan(0);
  expect((gana ? FIN : ANIMO)).toContain(document.querySelector('.constructor figcaption')?.textContent);
  expect(almacen.leer().some((i) => i.actividad === sello('java-familias') && i.acierto)).toBe(gana);
});

it('una etapa de la tienda pide sus escudos y se abre al ganarlos', () => {
  abrir('#/tienda');
  expect([...document.querySelectorAll('.parada details[open] h3')].map((h) => h.textContent)).toEqual(['Un producto que se protege solo']);
  expect(within(tarjeta('Un producto que se protege solo')).getByRole('link', { name: 'Escudo Java · Objetos' }).getAttribute('href')).toBe('#/examen/java-objetos');
  abrir('#/tienda', [sello('java-objetos')]);
  expect(screen.getByRole('link', { name: /Un producto que se protege solo.*0 de/ })).toBeTruthy();
});

it.each(['#/formacion/nada', '#/tema/java/nada', '#/practicar/nada/clases', '#/examen/nada'])('%s no existe, y lo dice', (hash) => {
  abrir(hash);
  expect(screen.getByRole('heading', { name: 'Ese camino no existe' })).toBeTruthy();
});
