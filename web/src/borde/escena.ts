import {
  AnimationMixer, Box3, DirectionalLight, Group, HemisphereLight, MathUtils, Matrix4, Mesh, OrthographicCamera, PCFShadowMap, Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
  type AnimationClip, type Object3D,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { modeloComun } from './modelos';

/** Lo que ocupa una pieza, con su calle alrededor. */
const PARCELA = { ancho: 9.4, fondo: 7.4 };

/** Milisegundos en los que empieza a levantarse toda la ciudad, tenga los edificios que tenga. */
const ENTRADA = 2000;

/** Radio del sol con sus rayos largos, en las unidades de su modelo. */
const RADIO_SOL = 1.6;

/** Una animación en marcha: su estado depende solo de la hora, así que se puede repetir o saltar al final. */
type Funcion = { mezclador: AnimationMixer; inicio: number; dura: number };
type Modelo = { raiz: Object3D; clips: AnimationClip[] };
/** Lo construido de una torre: plantas enteras y si hay otra en marcha. */
export type Obra = { levantadas: number; enObra: boolean };
export type Colocado = { id: string; url: string; columna: number; fila: number; rotulo: string | undefined; obra?: Obra };
/** El sol del código de acceso se dibuja debajo de `hueco`, el elemento de la página que lleva el campo. */
export type Sol = { hueco: HTMLElement | null; abierto: boolean };
export type Plano = { destruir: () => void };
export type Maqueta = Plano & {
  /** De 0 a 1: cuánto del edificio se ve. */
  construir: (parte: number) => void;
  mostrar: (clip: string, rotulos: Readonly<Record<string, string>>) => void;
};

const movimientoReducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function cargar(url: string): Promise<Modelo> {
  const { scene, animations } = await new GLTFLoader().loadAsync(url);
  scene.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.castShadow = o.name !== 'funda';
    o.receiveShadow = true;
  });
  return { raiz: scene, clips: animations };
}

const esquinasDe = ({ min, max }: Box3): Vector3[] =>
  [min.x, max.x].flatMap((x) => [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => new Vector3(x, y, z))));

/** Se miden antes de girar la malla: la caja de algo ya girado es mayor que él, y se vería pequeño. */
function esquinasDeMalla(malla: Object3D): Vector3[] {
  const suelta = malla.clone(false);
  new Matrix4().decompose(suelta.position, suelta.quaternion, suelta.scale);
  return esquinasDe(new Box3().setFromObject(suelta)).map((e) => e.applyMatrix4(malla.matrixWorld));
}

function extremos(valores: readonly number[]): { centro: number; medio: number } {
  const menor = Math.min(...valores);
  const mayor = Math.max(...valores);
  return { centro: (menor + mayor) / 2, medio: (mayor - menor) / 2 };
}

/** El rayo del clic también toca lo oculto: una planta sin levantar no debe tapar a la torre de detrás. */
const seVe = (o: Object3D | null): boolean => o === null || (o.visible && seVe(o.parent));

/** Escenario común: luz, cámara isométrica, giro con arrastre y pintado solo cuando algo cambia. */
class Escenario {
  readonly escena = new Scene();
  readonly camara = new OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  private readonly pintor = new WebGLRenderer({ antialias: true, alpha: true });
  private readonly letrero = new CSS2DRenderer();
  private readonly giro = new OrbitControls(this.camara, this.pintor.domElement);
  private readonly funciones = new Map<Object3D, Funcion>();
  private readonly rotulos: CSS2DObject[] = [];
  private readonly tamano = new ResizeObserver(() => this.ajustar());
  private esquinas: Vector3[] = [];
  private sol: { raiz: Object3D; hueco: HTMLElement } | undefined;
  private cuadro = 0;

  constructor(private readonly caja: HTMLElement) {
    this.pintor.shadowMap.enabled = true;
    this.pintor.shadowMap.type = PCFShadowMap;
    this.pintor.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.letrero.domElement.className = 'rotulos';
    caja.append(this.pintor.domElement, this.letrero.domElement);
    Object.assign(this.giro, { enableZoom: false, enablePan: false, minPolarAngle: 0.6, maxPolarAngle: 1.25 });
    this.pintor.domElement.style.touchAction = 'pan-y'; // en el móvil, arrastrar en vertical sigue moviendo la página
    this.giro.addEventListener('change', () => this.pintar());
  }

  /** Coloca cámara y sol según lo que haya en la escena. */
  mirar(): void {
    const limites = new Box3().setFromObject(this.escena);
    const centro = limites.getCenter(new Vector3());
    const lejos = limites.getSize(new Vector3()).length();
    this.escena.traverseVisible((o) => { if (o instanceof Mesh) this.esquinas.push(...esquinasDeMalla(o)); });
    this.camara.position.copy(centro).add(new Vector3(0.62, 0.72, 1).multiplyScalar(lejos));
    this.giro.target.copy(centro);
    this.iluminar(centro, lejos);
    this.giro.update();
    this.tamano.observe(this.caja);
    this.ajustar();
  }

  private iluminar(centro: Vector3, lejos: number): void {
    const sol = new DirectionalLight(0xffe9cf, 2.1);
    sol.position.copy(centro).add(new Vector3(0.45, 1, 0.65).multiplyScalar(lejos));
    sol.target.position.copy(centro);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    sol.shadow.normalBias = 0.03;
    const r = lejos / 2;
    Object.assign(sol.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: lejos * 3 });
    this.escena.add(sol, sol.target, new HemisphereLight(0xc4d6f5, 0x4a4a68, 1.5));
  }

  private ajustar(): void {
    const { clientWidth, clientHeight } = this.caja;
    this.pintor.setSize(clientWidth, clientHeight);
    this.letrero.setSize(clientWidth, clientHeight);
    this.pintar();
  }

  /** Todo lo que hay cabe siempre y queda centrado, se mire desde donde se mire. */
  private encuadrar(): void {
    this.camara.updateMatrixWorld();
    const vistas = this.esquinas.map((e) => e.clone().applyMatrix4(this.camara.matrixWorldInverse));
    const x = extremos(vistas.map((v) => v.x));
    const y = extremos(vistas.map((v) => v.y));
    const proporcion = this.caja.clientWidth / Math.max(1, this.caja.clientHeight);
    const alto = Math.max(y.medio, x.medio / proporcion) * 1.08;
    const ancho = alto * proporcion;
    Object.assign(this.camara, { left: x.centro - ancho, right: x.centro + ancho, top: y.centro + alto, bottom: y.centro - alto });
    this.camara.updateProjectionMatrix();
  }

  /** Va después de `mirar`: el sol no cuenta para encuadrar la ciudad. */
  ponerSol(raiz: Object3D, hueco: HTMLElement): void {
    this.sol = { raiz, hueco };
    this.escena.add(raiz);
    this.pintar();
  }

  /** De frente y en el mismo punto de la pantalla aunque gire la ciudad, y siempre detrás de ella. */
  private seguirSol(): void {
    if (!this.sol) return;
    const { raiz, hueco } = this.sol;
    const { left, top, right } = this.camara;
    const lienzo = this.pintor.domElement.getBoundingClientRect();
    const sitio = hueco.getBoundingClientRect();
    const metros = (right - left) / Math.max(1, this.caja.clientWidth);
    const x = left + (sitio.left - lienzo.left + sitio.width / 2) * metros;
    const y = top - (sitio.top - lienzo.top + sitio.height / 2) * metros;
    raiz.position.copy(this.camara.localToWorld(new Vector3(x, y, 20 - this.camara.far)));
    raiz.quaternion.copy(this.camara.quaternion);
    raiz.scale.setScalar(Math.max(0.001, (sitio.width * metros) / (2 * RADIO_SOL)));
  }

  pintar(): void {
    this.encuadrar();
    this.seguirSol();
    const escala = new Vector3();
    for (const r of this.rotulos) r.visible = r.getWorldScale(escala).x > 0.3; // el dueño del rótulo está oculto
    this.pintor.render(this.escena, this.camara);
    this.letrero.render(this.escena, this.camara);
  }

  rotular(donde: Object3D, texto: string, desvio = new Vector3()): void {
    const marca = document.createElement('span');
    marca.textContent = texto;
    const rotulo = new CSS2DObject(marca);
    rotulo.position.copy(desvio);
    donde.add(rotulo);
    this.rotulos.push(rotulo);
  }

  quitarRotulos(): void {
    for (const r of this.rotulos.splice(0)) r.removeFromParent();
  }

  /** Cada clip deja escrito el estado completo, así que se puede saltar de uno a cualquier otro. */
  reproducir({ raiz, clips }: Modelo, nombre: string, espera = 0): void {
    const clip = clips.find((c) => c.name === nombre);
    if (!clip) return;
    this.funciones.get(raiz)?.mezclador.stopAllAction();
    const mezclador = new AnimationMixer(raiz);
    mezclador.clipAction(clip).play();
    const inicio = movimientoReducido() ? -Infinity : performance.now() + espera;
    this.funciones.set(raiz, { mezclador, inicio, dura: clip.duration - 0.001 }); // justo al final volvería a empezar
    cancelAnimationFrame(this.cuadro);
    this.avanzar(performance.now());
  }

  private avanzar(ahora: number): void {
    let quedan = false;
    for (const { mezclador, inicio, dura } of this.funciones.values()) {
      const pasado = (ahora - inicio) / 1000;
      mezclador.setTime(MathUtils.clamp(pasado, 0, dura));
      quedan ||= pasado < dura;
    }
    this.pintar();
    if (quedan) this.cuadro = requestAnimationFrame((t) => this.avanzar(t));
  }

  alPulsar(elegir: (id: string) => void): void {
    const lienzo = this.pintor.domElement;
    let inicio = new Vector2();
    lienzo.addEventListener('pointerdown', (e) => { inicio = new Vector2(e.clientX, e.clientY); });
    lienzo.addEventListener('click', (e) => {
      if (inicio.distanceTo(new Vector2(e.clientX, e.clientY)) < 6) elegir(this.queHayEn(e)); // más lejos, era un giro
    });
  }

  private queHayEn({ clientX, clientY }: MouseEvent): string {
    const { left, top, width, height } = this.pintor.domElement.getBoundingClientRect();
    const rayo = new Raycaster();
    rayo.setFromCamera(new Vector2(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2), this.camara);
    let objeto = rayo.intersectObjects(this.escena.children).find((toque) => seVe(toque.object))?.object ?? null;
    while (objeto?.parent && objeto.parent !== this.escena) objeto = objeto.parent;
    return objeto?.name ?? '';
  }

  destruir(): void {
    cancelAnimationFrame(this.cuadro);
    this.tamano.disconnect();
    this.giro.dispose();
    this.pintor.dispose();
    this.pintor.forceContextLoss();
    this.pintor.domElement.remove();
    this.letrero.domElement.remove();
  }
}

/** Una pieza de cerca, para verla funcionar paso a paso. */
export async function abrirMaqueta(caja: HTMLElement, url: string): Promise<Maqueta> {
  const modelo = await cargar(url);
  const escenario = new Escenario(caja);
  escenario.escena.add(modelo.raiz);
  escenario.mirar();
  return {
    construir: (parte) => {
      construir(modelo.raiz, parte);
      escenario.pintar();
    },
    mostrar: (clip, rotulos) => {
      escenario.quitarRotulos();
      for (const [nodo, texto] of Object.entries(rotulos)) {
        const donde = modelo.raiz.getObjectByName(nodo);
        if (donde) escenario.rotular(donde, texto);
      }
      escenario.reproducir(modelo, clip);
    },
    destruir: () => escenario.destruir(),
  };
}

const plantasDe = (raiz: Object3D) => raiz.children.filter((o) => o.name.startsWith('piso-'));

/** Las plantas enteras que tocan; la corona y su dron, solo con todo hecho. El laboratorio de la calle está siempre. */
function construir(raiz: Object3D, parte: number): void {
  const plantas = plantasDe(raiz);
  for (const planta of plantas) planta.visible = Number(planta.name.slice('piso-'.length)) <= parte * plantas.length;
  for (const remate of raiz.children.filter((o) => o.name === 'corona' || o.name === 'dron')) remate.visible = parte >= 1;
}

/** Las plantas dominadas; encima, el andamio de la que se practica. Sin nada aún, un boceto de lo que será. */
function construirTorre(raiz: Object3D, { levantadas, enObra }: Obra): void {
  const plantas = plantasDe(raiz);
  construir(raiz, levantadas / plantas.length);
  const siguiente = plantas.find((p) => p.name === `piso-${levantadas + 1}`);
  for (const pieza of raiz.children) {
    if (pieza.name === 'boceto') pieza.visible = levantadas === 0 && !enObra;
    if (pieza.name !== 'andamio') continue;
    pieza.visible = enObra;
    if (siguiente) pieza.position.copy(siguiente.position);
  }
}

/** La ciudad entera. Lo levantado se construye al entrar, una pieza detrás de otra. */
export async function abrirPlano(caja: HTMLElement, solares: readonly Colocado[], elegir: (id: string) => void, { hueco, abierto }: Sol): Promise<Plano> {
  const urls = [...new Set([modeloComun('calle'), modeloComun('sol'), ...solares.map((s) => s.url)])];
  const cargados = new Map(await Promise.all(urls.map(async (url) => [url, await cargar(url)] as const)));
  const calle = cargados.get(modeloComun('calle'));
  const sol = cargados.get(modeloComun('sol'));
  const escenario = new Escenario(caja);
  const puestos = solares.flatMap((solar) => {
    const modelo = cargados.get(solar.url);
    if (!modelo) return [];
    const copia = modelo.raiz.clone();
    if (solar.obra) construirTorre(copia, solar.obra);
    return [{ solar, clips: modelo.clips, raiz: colocar(copia, solar) }];
  });
  escenario.escena.add(...puestos.map((p) => p.raiz));
  if (calle) escenario.escena.add(...solares.map((solar) => colocar(calle.raiz.clone(), solar)));
  escenario.mirar();
  for (const { solar, raiz } of puestos) {
    if (solar.rotulo !== undefined) escenario.rotular(raiz, solar.rotulo, new Vector3(0, 0.6, PARCELA.fondo / 2));
  }
  const animados = puestos.filter((p) => p.clips.length > 0);
  const turno = Math.min(500, ENTRADA / animados.length);
  animados.forEach((p, i) => escenario.reproducir(p, 'levantar', i * turno));
  if (sol && hueco) {
    escenario.ponerSol(sol.raiz, hueco);
    escenario.reproducir(sol, abierto ? 'amanecer' : 'reposo');
  }
  escenario.alPulsar(elegir);
  return { destruir: () => escenario.destruir() };
}

function colocar(modelo: Object3D, { id, columna, fila }: Colocado): Object3D {
  const raiz = new Group().add(modelo);
  raiz.name = id;
  raiz.position.set(columna * PARCELA.ancho, 0, fila * PARCELA.fondo);
  return raiz;
}
