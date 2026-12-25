import { readFileSync } from 'node:fs';
import { AnimationMixer, type Object3D, type OrthographicCamera, type Scene } from 'three';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { abrirMaqueta, abrirPlano } from './escena';

/** jsdom no tiene WebGL: se sustituye solo el pintor. Cámara, animaciones y modelos son los reales. */
const pintado = vi.hoisted(() => ({ escena: undefined as Scene | undefined, camara: undefined as OrthographicCamera | undefined, veces: 0, cerrados: 0 }));
vi.mock('three', async (original) => ({
  ...(await original<object>()),
  WebGLRenderer: class {
    domElement = document.createElement('canvas');
    shadowMap = {};
    setPixelRatio() { /* sin pantalla */ }
    setSize() { /* sin pantalla */ }
    render(escena: Scene, camara: OrthographicCamera) { Object.assign(pintado, { escena, camara, veces: pintado.veces + 1 }); }
    dispose() { pintado.cerrados++; }
    forceContextLoss() { /* sin contexto */ }
  },
}));
vi.mock('./modelos', () => ({ modeloComun: (nombre: string) => `http://localhost/ciudad/${nombre}.glb` }));

let reducido = false;
let caja: HTMLElement;
beforeEach(() => {
  reducido = false;
  Object.assign(pintado, { escena: undefined, veces: 0, cerrados: 0 });
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  vi.stubGlobal('matchMedia', () => ({ matches: reducido }));
  vi.stubGlobal('ResizeObserver', class { observe = vi.fn(); disconnect = vi.fn(); });
  vi.stubGlobal('fetch', (peticion: Request) => Promise.resolve(new Response(readFileSync(`../contenido${new URL(peticion.url).pathname}`))));
  caja = document.body.appendChild(document.createElement('div'));
  Object.defineProperties(caja, { clientWidth: { value: 800 }, clientHeight: { value: 400 } });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  caja.remove();
});

const JAVA = 'http://localhost/etapas/java-producto/pieza.glb';
const SIN_SOL = { hueco: null, abierto: false };
const PARCELA = 'http://localhost/ciudad/parcela.glb';
const nodo = (nombre: string) => pintado.escena?.getObjectByName(nombre) as Object3D;
const visibles = () => [...caja.querySelectorAll('span')].filter((s) => s.style.display !== 'none').map((s) => s.textContent);

it('un paso se ve moverse y se queda en su final', async () => {
  const maqueta = await abrirMaqueta(caja, JAVA);
  maqueta.mostrar('paso-2', { 'r-producto': 'Producto', 'r-dato': 'datos', 'no-existe': 'nada' });
  expect(nodo('producto').scale.x).toBeLessThan(0.01);
  expect(visibles()).toEqual(['datos']);
  vi.advanceTimersByTime(1500);
  const aMedias = nodo('producto').position.x;
  vi.advanceTimersByTime(3000);
  expect(nodo('producto').position.x).toBeGreaterThan(aMedias);
  expect(nodo('producto').position.x).toBeCloseTo(2.4, 1);
  expect(visibles()).toEqual(['Producto']);
  const { veces } = pintado;
  vi.advanceTimersByTime(1000);
  expect(pintado.veces).toBe(veces); // terminado: no gasta más
});

it('repetir vuelve al principio y cambiar de paso quita los rótulos anteriores', async () => {
  const maqueta = await abrirMaqueta(caja, JAVA);
  maqueta.mostrar('paso-2', { 'r-producto': 'Producto' });
  vi.advanceTimersByTime(4000);
  maqueta.mostrar('paso-2', { 'r-producto': 'Producto' });
  expect(nodo('producto').scale.x).toBeLessThan(0.01);
  maqueta.mostrar('paso-4', { 'r-brazo': 'Otra clase' });
  vi.advanceTimersByTime(4000);
  expect(visibles()).toEqual(['Otra clase']);
  maqueta.mostrar('no-existe', {});
  expect(visibles()).toEqual([]);
});

it('a medio construir solo se ven las plantas ganadas, y la corona al final', async () => {
  const maqueta = await abrirMaqueta(caja, JAVA);
  const plantas = () => ['bajo', 'piso-1', 'piso-2', 'piso-3', 'piso-4', 'corona', 'dron'].filter((n) => nodo(n).visible);
  maqueta.construir(0.1);
  expect(plantas()).toEqual(['bajo']);
  maqueta.construir(0.5);
  expect(plantas()).toEqual(['bajo', 'piso-1', 'piso-2']);
  maqueta.construir(0.99);
  expect(plantas()).toEqual(['bajo', 'piso-1', 'piso-2', 'piso-3']);
  maqueta.construir(1);
  expect(plantas()).toHaveLength(7);
});

it('con movimiento reducido se ve directamente el final', async () => {
  reducido = true;
  const maqueta = await abrirMaqueta(caja, JAVA);
  maqueta.mostrar('paso-2', {});
  expect(nodo('producto').position.x).toBeCloseTo(2.4, 1);
  const { veces } = pintado;
  vi.advanceTimersByTime(1000);
  expect(pintado.veces).toBe(veces);
});

it('la pieza entera cabe en la vista', async () => {
  await abrirMaqueta(caja, JAVA);
  const { camara } = pintado;
  if (!camara) throw new Error('No se ha pintado nada');
  for (const nombre of ['plaza', 'bajo', 'corona']) {
    const punto = nodo(nombre).position.clone().project(camara);
    expect(Math.max(Math.abs(punto.x), Math.abs(punto.y))).toBeLessThan(1);
  }
  expect((camara.right - camara.left) / (camara.top - camara.bottom)).toBeCloseTo(2);
});

it('cada solar tiene su copia en su sitio, y lo levantado se construye por turnos', async () => {
  const plano = await abrirPlano(caja, [
    { id: 'a', url: JAVA, columna: 0, fila: 0, rotulo: '1' }, { id: 'b', url: JAVA, columna: 1, fila: 0, rotulo: '2' },
    { id: 'c', url: PARCELA, columna: 0, fila: 1, rotulo: undefined },
  ], vi.fn(), SIN_SOL);
  expect(nodo('b').position.x).toBeGreaterThan(nodo('a').position.x);
  expect(nodo('c').position.z).toBeGreaterThan(nodo('a').position.z);
  expect(pintado.escena?.getObjectsByProperty('name', 'calle')).toHaveLength(3);
  expect(visibles()).toEqual(['1', '2']);
  const bajo = (id: string) => nodo(id).getObjectByName('bajo')?.scale.x ?? 0;
  vi.advanceTimersByTime(800);
  expect(bajo('a')).toBeCloseTo(1, 1);
  expect(bajo('b')).toBeLessThan(0.5);
  vi.advanceTimersByTime(3000);
  expect(bajo('b')).toBeCloseTo(1, 1);
  plano.destruir();
  expect(caja.children).toHaveLength(0);
  expect(pintado.cerrados).toBe(1);
});

const DOCKER = 'http://localhost/formacion/docker/torre.glb';

it('una torre enseña las plantas dominadas y, encima, el andamio de la que se practica', async () => {
  const torre = async (levantadas: number, enObra: boolean) => {
    const plano = await abrirPlano(caja, [{ id: 'docker', url: DOCKER, columna: 0, fila: 0, rotulo: 'Docker', obra: { levantadas, enObra } }], vi.fn(), SIN_SOL);
    const vistos = ['boceto', 'piso-1', 'piso-2', 'piso-3', 'piso-4', 'andamio', 'corona'].filter((n) => nodo(n).visible);
    vi.advanceTimersByTime(5000); // las plantas terminan de bajar
    const altura = nodo('andamio').position.y - nodo('piso-3').position.y;
    plano.destruir();
    return { vistos, altura };
  };
  expect((await torre(0, false)).vistos).toEqual(['boceto']);
  expect((await torre(0, true)).vistos).toEqual(['andamio']);
  const { vistos, altura } = await torre(2, true);
  expect(vistos).toEqual(['piso-1', 'piso-2', 'andamio']);
  expect(altura).toBeCloseTo(0);
  expect((await torre(4, false)).vistos).toEqual(['piso-1', 'piso-2', 'piso-3', 'piso-4', 'corona']);
});

const conSol = async (abierto: boolean) => {
  const hueco = document.createElement('div');
  hueco.getBoundingClientRect = () => ({ left: 20, top: 10, width: 120, height: 120 }) as DOMRect;
  await abrirPlano(caja, [{ id: 'a', url: PARCELA, columna: 0, fila: 0, rotulo: undefined }], vi.fn(), { hueco, abierto });
};

it('el sol queda debajo de su hueco, detrás de la ciudad y mirando a la cámara', async () => {
  await conSol(false);
  const { camara } = pintado;
  const sol = nodo('disco').parent as Object3D;
  if (!camara) throw new Error('No se ha pintado nada');
  const punto = sol.position.clone().project(camara);
  expect((punto.x + 1) * 400).toBeCloseTo(80);
  expect((1 - punto.y) * 200).toBeCloseTo(70);
  expect(punto.z).toBeGreaterThan(nodo('a').position.clone().project(camara).z);
  expect(punto.z).toBeLessThan(1);
  expect(sol.quaternion.angleTo(camara.quaternion)).toBeCloseTo(0);
  expect((sol.scale.x * 3.2 * 800) / (camara.right - camara.left)).toBeCloseTo(120);
});

it('el sol estira los rayos largos solo con el acceso abierto', async () => {
  await conSol(false);
  expect(nodo('largos').scale.x).toBeLessThan(0.01);
  await conSol(true);
  vi.advanceTimersByTime(3000);
  expect(nodo('largos').scale.x).toBeCloseTo(1, 1);
});

it('un clic elige la pieza; un arrastre solo gira', async () => {
  const elegir = vi.fn();
  await abrirPlano(caja, [{ id: 'a', url: PARCELA, columna: 0, fila: 0, rotulo: undefined }], elegir, SIN_SOL);
  const lienzo = caja.querySelector('canvas') as HTMLCanvasElement;
  lienzo.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 400 }) as DOMRect;
  lienzo.setPointerCapture = vi.fn();
  const pulsar = (desde: number, hasta: number) => {
    lienzo.dispatchEvent(new MouseEvent('pointerdown', { clientX: desde, clientY: 200 }));
    lienzo.dispatchEvent(new MouseEvent('click', { clientX: hasta, clientY: 200 }));
  };
  pulsar(400, 401);
  expect(elegir).toHaveBeenLastCalledWith('a');
  pulsar(300, 400);
  expect(elegir).toHaveBeenCalledOnce();
  pulsar(2, 2);
  expect(elegir).toHaveBeenLastCalledWith('');
});

it('al cerrar a mitad de una animación no se vuelve a pintar', async () => {
  const maqueta = await abrirMaqueta(caja, JAVA);
  const avanzar = vi.spyOn(AnimationMixer.prototype, 'setTime');
  maqueta.mostrar('paso-1', {});
  maqueta.destruir();
  avanzar.mockClear();
  vi.advanceTimersByTime(2000);
  expect(avanzar).not.toHaveBeenCalled();
});
