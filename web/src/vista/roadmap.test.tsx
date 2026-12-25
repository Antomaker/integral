import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { abrirMaqueta } from '../borde/escena';
import { ANIMO } from '../dominio/personaje';
import { App } from './App';
import { almacenCon, contenido, prepararNavegador } from './entorno.test.util';

vi.mock('../borde/escena', () => ({ abrirMaqueta: vi.fn() }));
prepararNavegador();

/** jsdom no sabe qué hay en pantalla: cada prueba decide qué se ve. */
let vigias: { avisar: IntersectionObserverCallback; caja: Element }[] = [];
const maqueta = { construir: vi.fn(), mostrar: vi.fn(), destruir: vi.fn() };
beforeEach(() => {
  vigias = [];
  maqueta.construir.mockReset();
  maqueta.mostrar.mockReset();
  maqueta.destruir.mockReset();
  vi.mocked(abrirMaqueta).mockReset().mockResolvedValue(maqueta);
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private readonly avisar: IntersectionObserverCallback) {}
    observe(caja: Element) { vigias.push({ avisar: this.avisar, caja }); }
    disconnect() { vigias = vigias.filter((v) => v.avisar !== this.avisar); }
  });
});

function abrir(completas: string[] = [], sueltas: string[] = []) {
  window.location.hash = '#/tienda';
  render(<App contenido={contenido} almacen={almacenCon(completas, sueltas)} />);
}
const parada = (titulo: string) => screen.getByRole('heading', { name: titulo }).closest('.parada') as HTMLElement;
const ver = (titulo: string, seVe: boolean) => {
  const vigia = vigias.find((v) => parada(titulo).contains(v.caja));
  act(() => vigia?.avisar([{ isIntersecting: seVe } as IntersectionObserverEntry], {} as IntersectionObserver));
};
const PRIMERA = 'Un producto que se protege solo';

it('el camino pasa por todas las etapas, en orden y numeradas', () => {
  abrir();
  const paradas = [...document.querySelectorAll('.parada')];
  expect(paradas.map((p) => p.querySelector('.hito')?.textContent)).toEqual(contenido.etapas.map((_, i) => String(i + 1)));
  expect(paradas[0]).toBe(parada(PRIMERA));
});

it('sin nada hecho solo está el solar, aunque la etapa ya esté desbloqueada', () => {
  abrir(['java-producto']);
  expect(within(parada(PRIMERA)).getByRole('link', { name: 'Ver por dentro: La torre de productos' }).getAttribute('href')).toBe('#/ciudad/java-producto');
  expect(within(parada('Tabla o documento')).getByText('0 de 9')).toBeTruthy();
  expect(screen.getAllByRole('link', { name: /Ver por dentro/ })).toHaveLength(1);
});

it('el edificio se construye al llegar, se suelta al alejarse y al volver ya está en pie', async () => {
  abrir(['java-producto']);
  expect(abrirMaqueta).not.toHaveBeenCalled();
  ver(PRIMERA, true);
  await waitFor(() => { expect(maqueta.mostrar).toHaveBeenLastCalledWith('levantar', {}); });
  expect(vi.mocked(abrirMaqueta).mock.lastCall?.[1]).toContain('java-producto');
  ver(PRIMERA, false);
  expect(maqueta.destruir).toHaveBeenCalledOnce();
  ver(PRIMERA, true);
  await waitFor(() => { expect(maqueta.mostrar).toHaveBeenLastCalledWith('reposo', {}); });
});

it('el edificio mide el progreso: crece con cada actividad', async () => {
  const deDatos = contenido.etapas.find((e) => e.id === 'datos-producto')?.actividades.map((a) => a.id) ?? [];
  abrir(['java-producto'], deDatos.slice(0, 3));
  expect(within(parada(PRIMERA)).getByText('La torre de productos · 100 %')).toBeTruthy();
  expect(within(parada('Tabla o documento')).getByText('El almacén de dos formas · 33 %')).toBeTruthy();
  ver('Tabla o documento', true);
  await waitFor(() => { expect(maqueta.construir).toHaveBeenLastCalledWith(3 / 9); });
});

it('arriba se puede seguir por donde ibas, hasta que no queda nada', () => {
  abrir(['java-producto']);
  expect(screen.getByRole('link', { name: /^Seguir: Tabla o documento/ }).getAttribute('href')).toBe('#/etapa/datos-producto/leccion');
  cleanup();
  abrir(contenido.etapas.map((e) => e.id));
  expect(screen.queryByRole('link', { name: /^Seguir/ })).toBeNull();
});

const caminante = () => document.querySelector('.caminante') as HTMLElement;
const verCaminante = () => {
  const vigia = vigias.find((v) => caminante().contains(v.caja));
  act(() => vigia?.avisar([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
};

it('el constructor espera en la parada de antes, anda a la que toca y construye', async () => {
  vi.useFakeTimers();
  abrir(['java-producto']);
  expect(caminante().dataset['parada']).toBe('0');
  expect(within(caminante()).getByText('Seguimos con «Tabla o documento»: 0 de 9.')).toBeTruthy();
  verCaminante();
  await act(() => vi.advanceTimersByTimeAsync(10));
  expect(caminante().dataset['parada']).toBe('1');
  expect(maqueta.mostrar).toHaveBeenLastCalledWith('andar', {});
  await act(() => vi.advanceTimersByTimeAsync(2000));
  expect(maqueta.mostrar).toHaveBeenLastCalledWith('construir', {});
});

it('al andar sigue la curva de la calzada, no la recta entre los hitos', async () => {
  vi.useFakeTimers();
  const animar = vi.fn<(fotogramas: Keyframe[], opciones: KeyframeAnimationOptions) => Animation>();
  Element.prototype.animate = animar;
  abrir(['java-producto']);
  document.querySelectorAll('.parada .tramo').forEach((tramo, i) => {
    tramo.getBoundingClientRect = () => new DOMRect(0, i * 200, 100, 200);
  });
  verCaminante();
  await act(() => vi.advanceTimersByTimeAsync(10));
  const [fotogramas, opciones] = animar.mock.calls[0] ?? [];
  const puntos = (fotogramas ?? []).map((f) => (/translate\(([\d.]+)px, ([\d.]+)px/.exec(String(f.transform)) ?? []).slice(1).map(Number));
  expect(puntos.length).toBeGreaterThan(10);
  expect(puntos[0]?.[0]).toBeCloseTo(84);
  expect(puntos.at(-1)?.[0]).toBeCloseTo(16); // la segunda parada va en espejo
  const recta = (y: number) => 84 - ((y - 100) / 200) * 68;
  expect(puntos.some(([x = 0, y = 0]) => Math.abs(x - recta(y)) > 3)).toBe(true);
  expect(opciones).toMatchObject({ duration: 2000 });
  Reflect.deleteProperty(Element.prototype, 'animate');
});

it('si acabas de fallar, se cae en esa parada y te anima', () => {
  const de = (id: string) => contenido.etapas.find((e) => e.id === id)?.actividades[0]?.id ?? '';
  const almacen = almacenCon(['java-producto']);
  almacen.guardar([{ id: 'ahora', actividad: de('datos-producto'), fecha: new Date().toISOString(), acierto: false }]);
  window.location.hash = '#/tienda';
  render(<App contenido={contenido} almacen={almacen} />);
  expect(caminante().dataset['parada']).toBe('1');
  expect(ANIMO).toContain(within(caminante()).getByRole('status').textContent);
});
