import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { crearAlmacen, type Almacen } from '../borde/almacen';
import { archivos, lecciones } from '../borde/archivos';
import { montarContenido } from '../dominio/contenido';

/** El contenido real: si un archivo está mal, las pruebas de pantalla no arrancan. */
export const contenidoReal = montarContenido(archivos, lecciones);
/** El mismo, sin que las etapas pidan escudos: la mayoría de pruebas miran la tienda, no la puerta. */
export const contenido = { ...contenidoReal, etapas: contenidoReal.etapas.map((e) => ({ ...e, escudos: [] })) };

/** Un navegador donde ya se han completado estas etapas y, aparte, estas actividades. */
export function almacenCon(etapas: readonly string[], sueltas: readonly string[] = []): Almacen {
  const almacen = crearAlmacen(localStorage);
  const hechas = contenido.etapas.filter((e) => etapas.includes(e.id)).flatMap((e) => e.actividades.map((a) => a.id));
  almacen.guardar([...hechas, ...sueltas].map((id) => ({ id, actividad: id, fecha: '2026-12-10T10:00:00.000Z', acierto: true })));
  return almacen;
}

/** La pregunta que está en pantalla: se reconoce por sus opciones. */
export function preguntaEnPantalla(opciones: readonly (string | null)[]) {
  const limpio = (t: string) => t.replaceAll('`', '').replaceAll(/\*([\w-]+)\*/g, '$1');
  const pregunta = contenido.bancos.flatMap((b) => b.preguntas)
    .find((p) => opciones.length === p.distractores.length + 1 && [p.correcta, ...p.distractores].every((o) => opciones.includes(limpio(o))));
  if (!pregunta) throw new Error(`No reconozco la pregunta: ${opciones.join(' | ')}`);
  return { pregunta, correcta: limpio(pregunta.correcta), falsa: limpio(pregunta.distractores[0] ?? '') };
}

/** Lo que jsdom no trae, y un navegador limpio en cada prueba. */
export function prepararNavegador(): void {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('integral:intro', 'vista'); // casi todas las pruebas miran la app, no la intro
    window.location.hash = '';
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    vi.stubGlobal('scrollTo', vi.fn());
    vi.stubGlobal('IntersectionObserver', class { observe = vi.fn(); disconnect = vi.fn(); });
    vi.stubGlobal('ResizeObserver', class { observe = vi.fn(); disconnect = vi.fn(); });
    // Chrome devuelve una promesa, aunque los tipos digan void.
    Object.assign(Element.prototype, { scrollIntoView: vi.fn(() => Promise.resolve()) });
    Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
}
