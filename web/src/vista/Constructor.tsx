import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { modeloComun } from '../borde/modelos';
import { aIgualDistancia, porLaCalzada, type PuntoDeLaCalzada } from '../dominio/calzada';
import { DURACION, pasosDe, type Clip, type PasoDelPersonaje, type Reaccion, type Recorrido } from '../dominio/personaje';
import { quieto } from './movimiento';
import { useCerca } from './useCerca';
import { useEscena } from './useEscena';

type Gesto = { modelo: 'personaje'; clip: Clip | 'reposo' } | { modelo: 'cartel'; clip: 'invitar' };

/** El robot constructor en 3D, haciendo un gesto. Sin 3D no se ve, pero lo que dice sigue ahí. */
function Muneco({ modelo, clip }: Gesto) {
  const abrir = useCallback(async (caja: HTMLElement) => (await import('../borde/escena')).abrirMaqueta(caja, modeloComun(modelo)), [modelo]);
  const [caja, estado] = useEscena(abrir);
  useEffect(() => {
    if (estado.tipo === 'lista') estado.escena.mostrar(clip, {});
  }, [estado, clip]);
  return <div className="muneco" ref={caja} aria-hidden />;
}

/** En la portada: clava el cartel de quien creó la app y saluda. El texto de al lado dice lo mismo. */
export function Invitacion() {
  const sitio = useRef<HTMLDivElement>(null);
  const cerca = useCerca(sitio);
  return <div className="invitacion" ref={sitio}>{cerca && <Muneco modelo="cartel" clip="invitar" />}</div>;
}

/** Junto a un resultado: se cae y anima si fallaste, construye si acertaste y celebra si terminaste. */
export function Constructor({ gesto, mensaje }: Reaccion) {
  const sitio = useRef<HTMLElement>(null);
  const cerca = useCerca(sitio);
  return (
    <figure className="constructor" ref={sitio}>
      {cerca && <Muneco modelo="personaje" clip={gesto} />}
      <figcaption className="bocadillo">{mensaje}</figcaption>
    </figure>
  );
}

/**
 * El camino con el constructor encima, de pie sobre el hito de su parada. Empieza al verse: hace su gesto, anda por
 * la calzada y construye. Con movimiento reducido, aparece ya en su sitio haciendo lo último.
 */
export function Caminante({ recorrido, children }: { recorrido: Recorrido; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const figura = useRef<HTMLElement>(null);
  const cerca = useCerca(figura);
  const { desde, hasta, gesto, mensaje } = recorrido;
  const pasos = useMemo(() => pasosDe({ desde, hasta, gesto, mensaje }), [desde, hasta, gesto, mensaje]);
  const paso = useSecuencia(pasos, cerca) ?? { parada: desde, clip: 'reposo' as const };
  const sitio = useSitio(caja, paso.parada);
  useAndar(caja, figura, paso.parada);
  const clases = ['caminante', cerca && 'visto', paso.parada % 2 === 1 && 'espejo'].filter(Boolean).join(' ');
  return (
    <div className="recorrido" ref={caja}>
      <p className="bocadillo fijo" aria-hidden>{mensaje}</p>
      {children}
      <figure ref={figura} className={clases} data-parada={paso.parada} style={sitio && { transform: `translate(${sitio.x}px, ${sitio.y}px)` }}>
        {cerca && <Muneco modelo="personaje" clip={paso.clip} />}
        <figcaption className="bocadillo" role="status">{mensaje}</figcaption>
      </figure>
    </div>
  );
}

/** El paso en curso: ninguno hasta que se ve, y cada uno cuando acaba la animación del anterior. */
function useSecuencia(pasos: readonly PasoDelPersonaje[], empezar: boolean): PasoDelPersonaje | undefined {
  const [n, setN] = useState(-1);
  useEffect(() => {
    if (!empezar || n >= pasos.length - 1) return undefined;
    const actual = pasos[n];
    const espera = quieto() ? 0 : (actual ? DURACION[actual.clip] : 0) * 1000;
    const reloj = setTimeout(() => setN(quieto() ? pasos.length - 1 : n + 1), espera);
    return () => clearTimeout(reloj);
  }, [empezar, n, pasos]);
  return pasos[n];
}

type Sitio = { x: number; y: number };
const mitadDe = (figura: Element | null | undefined) => (figura?.clientWidth ?? 0) / 2;

/**
 * Anda de la parada anterior a esta por la calzada: la misma curva que dibuja cada tramo, en espejo en las pares.
 * La primera vez, o con movimiento reducido, no anda: aparece ya en su sitio.
 */
function useAndar(caja: RefObject<HTMLDivElement | null>, figura: RefObject<HTMLElement | null>, parada: number) {
  const antes = useRef<number>(undefined);
  useLayoutEffect(() => {
    const desde = antes.current;
    antes.current = parada;
    if (desde === undefined || quieto() || !caja.current || !figura.current?.animate) return;
    const camino = enPantalla(caja.current, porLaCalzada(desde, parada), mitadDe(figura.current));
    const fotogramas = aIgualDistancia(camino, 40).map(({ x, y }) => ({ transform: `translate(${x}px, ${y}px)` }));
    if (fotogramas.length > 1) figura.current.animate(fotogramas, { duration: DURACION.andar * 1000, easing: 'ease-in-out' });
  }, [caja, figura, parada]);
}

/** Pasa los puntos del dibujo de cada tramo a píxeles dentro del camino. */
function enPantalla(caja: HTMLElement, puntos: readonly PuntoDeLaCalzada[], minimo: number): Sitio[] {
  const marco = caja.getBoundingClientRect();
  const paradas = caja.querySelectorAll('.parada');
  return puntos.flatMap(({ parada, x, y }) => {
    const li = paradas[parada];
    const tramo = li?.querySelector('.tramo')?.getBoundingClientRect();
    if (!li || !tramo) return [];
    const ancho = li.classList.contains('espejo') ? 100 - x : x;
    return [{ x: Math.max(minimo, tramo.left - marco.left + (ancho / 100) * tramo.width), y: tramo.top - marco.top + (y / 100) * tramo.height }];
  });
}

/** El punto donde pisa el constructor: el centro del hito de su parada, nunca tan a la izquierda que se salga. */
function useSitio(caja: RefObject<HTMLDivElement | null>, parada: number): Sitio | undefined {
  const [sitio, setSitio] = useState<Sitio>();
  useLayoutEffect(() => {
    const medir = () => {
      const hito = caja.current?.querySelectorAll('.parada > .hito')[parada];
      const marco = caja.current?.getBoundingClientRect();
      if (!hito || !marco) return;
      const { left, top, width, height } = hito.getBoundingClientRect();
      setSitio({ x: Math.max(mitadDe(caja.current?.querySelector('.caminante')), left + width / 2 - marco.left), y: top + height / 2 - marco.top });
    };
    medir();
    const vigia = new ResizeObserver(medir);
    if (caja.current) vigia.observe(caja.current);
    return () => vigia.disconnect();
  }, [caja, parada]);
  return sitio;
}
