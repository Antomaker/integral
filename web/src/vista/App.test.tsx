import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { crearAlmacen } from '../borde/almacen';
import { seguirAtlas } from '../borde/atlas';
import type { Etapa } from '../dominio/contenido';
import { ANIMO, FIN } from '../dominio/personaje';
import { superadas } from '../dominio/progreso';
import { App } from './App';
import './Editor'; // ya cargado: lo que tarde en compilarse no es lo que se prueba
import { contenido, prepararNavegador } from './entorno.test.util';

const etapa = (id: string) => contenido.etapas.find((e) => e.id === id) as Etapa;

prepararNavegador();

function abrir(hash = '#/tienda', completas: string[] = []) {
  const almacen = crearAlmacen(localStorage);
  almacen.guardar(completas.flatMap((id) => etapa(id).actividades).map((a) => ({ id: a.id, actividad: a.id, fecha: '2026-12-10T10:00:00.000Z', acierto: true })));
  seguirAtlas(localStorage, almacen, contenido.etapas.flatMap((e) => e.actividades));
  window.location.hash = hash;
  render(<App contenido={contenido} almacen={almacen} />);
  return userEvent.setup();
}
const hechas = () => [...superadas(crearAlmacen(localStorage).leer())];
const taller = (resultado: string, estado = 200) =>
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify({ resultado, detalle: 'detalle del taller' }), { status: estado }))));

it('el mapa bloquea la segunda etapa y lleva a lo que falta', () => {
  abrir();
  const tarjeta = screen.getByRole('heading', { name: 'Tabla o documento' }).closest('.casilla') as HTMLElement;
  expect(within(tarjeta).getByRole('link', { name: 'Un producto que se protege solo' }).getAttribute('href')).toBe('#/etapa/java-producto/leccion');
});

it('completar la primera abre la segunda', () => {
  abrir('#/tienda', ['java-producto']);
  expect(screen.getByRole('link', { name: /^Datos Tabla o documento/ }).getAttribute('href')).toBe('#/etapa/datos-producto/leccion');
  expect(screen.getByRole('link', { name: /Un producto que se protege solo.*Completa/ })).toBeTruthy();
});

it('una etapa bloqueada no se abre desde su dirección', () => {
  abrir('#/etapa/datos-producto/leccion');
  expect(screen.getByRole('heading', { name: 'Esta etapa sigue cerrada' })).toBeTruthy();
});

it.each([['#/etapa/nada/leccion', 'Esa etapa no existe'], ['#/etapa/java-producto/nada', 'Ese paso no existe']])('%s lo explica', (hash, titulo) => {
  abrir(hash);
  expect(screen.getByRole('heading', { name: titulo })).toBeTruthy();
});

it('fallar o adivinar no supera la pregunta; saberlo, sí', async () => {
  const usuario = abrir('#/etapa/java-producto/java-constructor');
  const contestar = async (opcion: RegExp, confianza: string) => {
    await usuario.click(screen.getByRole('button', { name: opcion }));
    await usuario.click(screen.getByRole('button', { name: confianza }));
  };
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Lo sé' }).disabled).toBe(true);

  await contestar(/Debe ser siempre/, 'Lo sé');
  expect(screen.getByRole('heading', { name: 'No es esa' })).toBeTruthy();
  expect(ANIMO).toContain(document.querySelector('.constructor figcaption')?.textContent);
  expect(hechas()).toEqual([]);

  await usuario.click(screen.getByRole('button', { name: 'Intentar otra vez' }));
  await contestar(/No declara tipo/, 'Adivino');
  expect(screen.getByRole('heading', { name: /adivinando/ })).toBeTruthy();
  expect(hechas()).toEqual([]);

  await usuario.click(screen.getByRole('button', { name: 'Intentar otra vez' }));
  await contestar(/No declara tipo/, 'Tengo dudas');
  expect(screen.getByRole('heading', { name: 'Correcto' })).toBeTruthy();
  expect(screen.getByText('Un ladrillo más. Sigue así.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Intentar otra vez' })).toBeNull();
  expect(hechas()).toEqual(['java-constructor']);
});

it('al responder se lee el resultado, y cada opción dice qué es sin depender del color', async () => {
  const usuario = abrir('#/etapa/java-producto/java-constructor');
  await usuario.click(screen.getByRole('button', { name: /Debe ser siempre/ }));
  await usuario.click(screen.getByRole('button', { name: 'Lo sé' }));
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'No es esa' }));
  expect(screen.getByRole('button', { name: /No declara tipo.*Correcta/ })).toBeTruthy();
  expect(screen.getByRole('button', { name: /Debe ser siempre.*Tu respuesta/ })).toBeTruthy();
  expect(screen.getAllByRole('button', { name: /Correcta|Tu respuesta/ })).toHaveLength(2);

  await usuario.click(screen.getByRole('button', { name: 'Intentar otra vez' }));
  expect(document.activeElement).toBe(screen.getByRole('group', { name: 'Opciones' }));
});

it('cambiar de pantalla lleva al título nuevo, en la página y en la pestaña', () => {
  abrir('#/etapa/java-producto/java-constructor');
  expect(document.title).toBe('Constructor o método · Integral');
  expect(document.activeElement).toBe(document.body);

  const ir = (hash: string) => {
    act(() => {
      window.location.hash = hash;
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
  };
  ir('#/etapa/java-producto/java-this');
  expect(document.title).toBe('El this que falta · Integral');
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'El this que falta' }));
  ir('#/tienda');
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Una tienda, cuatro miradas' }));
});

it('la lección que sale de un roadmap dice de cuál, y no cuenta como actividad', () => {
  abrir('#/etapa/java-producto/java-leccion-constructores');
  expect(screen.getByRole('heading', { level: 1, name: 'Constructores' })).toBeTruthy();
  expect(screen.getByText('De tu roadmap: Java · Constructores')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Siguiente: Constructor o método' })).toBeTruthy();
  expect(document.title).toBe('Constructores · Integral');
});

it('el editor se anuncia con su nombre', async () => {
  abrir('#/etapa/java-producto/java-reto-producto');
  expect(await screen.findByRole('textbox', { name: 'Tu código' })).toBeTruthy();
});

it('probar el código conserva el foco y enseña el resultado', async () => {
  let responder = () => {}; // responde la prueba, no un reloj: con el equipo cargado llegaba antes del segundo clic
  const lenta = () => new Promise<Response>((listo) => { responder = () => listo(new Response('{"resultado":"fallo","detalle":"✘ precio"}')); });
  vi.stubGlobal('fetch', vi.fn(lenta));
  const desplazar = vi.fn(() => Promise.resolve());
  Object.assign(Element.prototype, { scrollIntoView: desplazar });
  const usuario = abrir('#/etapa/java-producto/java-reto-producto');
  const boton = screen.getByRole('button', { name: 'Probar mi código' });
  desplazar.mockClear();
  await usuario.dblClick(boton);
  expect(fetch).toHaveBeenCalledTimes(1);
  responder();
  const titulo = await screen.findByRole('heading', { name: 'Todavía no: el resultado no es el esperado' });
  expect(document.activeElement).toBe(boton);
  expect(desplazar.mock.contexts).toContain(titulo.parentElement);

  await usuario.click(boton);
  responder();
  await screen.findByRole('button', { name: 'Probar mi código' });
  expect(fetch).toHaveBeenCalledTimes(2);
});

it('un reto aprobado queda hecho y enseña lo que dijo el taller', async () => {
  taller('aprobado');
  const usuario = abrir('#/etapa/java-producto/java-reto-producto');
  await usuario.click(screen.getByRole('button', { name: 'Probar mi código' }));
  expect(await screen.findByRole('heading', { name: 'Aprobado' })).toBeTruthy();
  expect(FIN).toContain(document.querySelector('.constructor figcaption')?.textContent);
  expect(screen.getByText('detalle del taller')).toBeTruthy();
  expect(hechas()).toEqual(['java-reto-producto']);
});

it('si el taller no está, no se guarda ningún intento', async () => {
  taller('', 503);
  const usuario = abrir('#/etapa/java-producto/java-reto-producto');
  await usuario.click(screen.getByRole('button', { name: 'Probar mi código' }));
  expect(await screen.findByRole('heading', { name: /no está disponible/ })).toBeTruthy();
  expect(document.querySelector('.constructor')).toBeNull();
  expect(crearAlmacen(localStorage).leer()).toEqual([]);
});

it('el código a medias se recupera y se puede descartar', async () => {
  localStorage.setItem('integral:borrador:java-reto-producto', '// a medias');
  const usuario = abrir('#/etapa/java-producto/java-reto-producto');
  expect(await screen.findByText('// a medias')).toBeTruthy();
  await usuario.click(screen.getByRole('button', { name: 'Empezar de nuevo' }));
  expect(screen.queryByText('// a medias')).toBeNull();
  expect(localStorage.getItem('integral:borrador:java-reto-producto')).toBeNull();
});

it('terminar la lección en el atlas la marca aquí', () => {
  abrir('#/etapa/arquitectura-peticion/atlas-peticion', ['java-producto', 'datos-producto']);
  expect(screen.getByText(/Llega hasta el último paso/)).toBeTruthy();
  act(() => {
    localStorage.setItem('atlas-progreso', '{"lec":{"peticion":1}}');
    window.dispatchEvent(new StorageEvent('storage', { key: 'atlas-progreso' }));
  });
  expect(screen.getByText(/Lección terminada/)).toBeTruthy();
});

it('el atlas se abre en la lección de la actividad', () => {
  abrir('#/etapa/arquitectura-caida/atlas-bd', contenido.etapas.map((e) => e.id));
  const marco = screen.getByTitle<HTMLIFrameElement>('Atlas de Arquitectura 3D');
  const lesOpen = vi.fn();
  Object.assign(marco.contentWindow as Window, { lesOpen });
  fireEvent.load(marco);
  expect(lesOpen).toHaveBeenCalledWith('bd');
});

it('si el atlas no carga, la etapa sigue en pie', () => {
  abrir('#/etapa/arquitectura-caida/atlas-bd', contenido.etapas.map((e) => e.id));
  fireEvent.load(screen.getByTitle('Atlas de Arquitectura 3D'));
  expect(screen.getByText(/Lección terminada/)).toBeTruthy();
});

it('la copia de seguridad se guarda y se recupera', async () => {
  let copia: Blob | undefined;
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: (b: Blob) => { copia = b; return 'blob:x'; }, revokeObjectURL: vi.fn() }));
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  const usuario = abrir('#/tienda', ['java-producto']);
  await usuario.click(screen.getByText('Mi progreso'));
  await usuario.click(screen.getByRole('button', { name: 'Guardar copia' }));
  const texto = await (copia as Blob).text();

  cleanup();
  localStorage.clear();
  const otro = abrir();
  const subir = (contenidoArchivo: string) => otro.upload(screen.getByLabelText('Recuperar copia'), new File([contenidoArchivo], 'c.json', { type: 'application/json' }));
  await subir('otra cosa');
  expect(await screen.findByText(/no es una copia de esta app/)).toBeTruthy();
  expect(hechas()).toEqual([]);
  await subir(texto);
  expect(await screen.findByText('Recuperados 6 intentos.')).toBeTruthy();
  expect(hechas()).toEqual(etapa('java-producto').actividades.map((a) => a.id));
});

it('un reto da sus pistas de una en una, y al acabarse quita el botón', async () => {
  const usuario = abrir('#/etapa/java-producto/java-reto-producto');
  const reto = etapa('java-producto').actividades.find((a) => a.tipo === 'java');
  const total = reto?.tipo === 'java' ? reto.pistas.length : 0;
  expect(screen.queryByRole('list', { name: 'Pistas' })).toBeNull();
  for (let vistas = 0; vistas < total; vistas += 1) {
    await usuario.click(screen.getByRole('button', { name: `Dame una pista (${vistas + 1} de ${total})` }));
    expect(screen.getByRole('list', { name: 'Pistas' }).children).toHaveLength(vistas + 1);
  }
  expect(screen.queryByRole('button', { name: /Dame una pista/ })).toBeNull();
});
