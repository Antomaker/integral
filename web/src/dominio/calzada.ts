/** Un punto en las unidades del dibujo de un tramo: de 0 a 100 a lo ancho y a lo alto. */
export type Punto = { x: number; y: number };
export type PuntoDeLaCalzada = Punto & { parada: number };
type Curva = readonly [Punto, Punto, Punto, Punto];

/** Cada tramo baja de arriba al hito (x 84, a media altura) y del hito abajo. Las pares lo dibujan en espejo. */
type Mitad = 'entrada' | 'salida';
const curva = (mitad: Mitad): Curva => ({
  entrada: [{ x: 50, y: 0 }, { x: 50, y: 25 }, { x: 84, y: 25 }, { x: 84, y: 50 }],
  salida: [{ x: 84, y: 50 }, { x: 84, y: 75 }, { x: 50, y: 75 }, { x: 50, y: 100 }],
} as const satisfies Record<Mitad, Curva>)[mitad];
const PASOS = 8;

const texto = ({ x, y }: Punto) => `${x} ${y}`;
const seguir = (mitad: Curva) => `C${mitad.slice(1).map(texto).join(' ')}`;
/** El dibujo de un tramo, para el `d` de su SVG. */
export const trazo = () => `M${texto(curva('entrada')[0])}${seguir(curva('entrada'))}${seguir(curva('salida'))}`;

function enLaCurva([a, b, c, d]: Curva, t: number): Punto {
  const u = 1 - t;
  const mezcla = (k: 'x' | 'y') => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
  return { x: mezcla('x'), y: mezcla('y') };
}

const recorrer = (mitad: Mitad, parada: number, desde: number) =>
  Array.from({ length: PASOS + 1 - desde }, (_, i) => ({ parada, ...enLaCurva(curva(mitad), (i + desde) / PASOS) }));

function haciaAbajo(desde: number, hasta: number): PuntoDeLaCalzada[] {
  const puntos = recorrer('salida', desde, 0);
  for (let parada = desde + 1; parada < hasta; parada++) puntos.push(...recorrer('entrada', parada, 0), ...recorrer('salida', parada, 1));
  return [...puntos, ...recorrer('entrada', hasta, 0)];
}

/** Por dónde anda el constructor de un hito a otro, siguiendo la curva de cada tramo. Quedarse no es andar. */
export function porLaCalzada(desde: number, hasta: number): PuntoDeLaCalzada[] {
  if (desde > hasta) return haciaAbajo(hasta, desde).toReversed();
  return desde === hasta ? [] : haciaAbajo(desde, hasta);
}

const distancia = (a: Punto, b: Punto) => Math.hypot(b.x - a.x, b.y - a.y);

function enElTrayecto(puntos: readonly Punto[], recorrido: number, final: Punto): Punto {
  let falta = recorrido;
  for (const [i, b] of puntos.slice(1).entries()) {
    const a = puntos[i] ?? b;
    const largo = distancia(a, b);
    // Stryker disable next-line EqualityOperator: equivalente; en la frontera, el final de un segmento es el principio del siguiente
    if (falta <= largo && largo > 0) return { x: a.x + ((b.x - a.x) * falta) / largo, y: a.y + ((b.y - a.y) * falta) / largo };
    falta -= largo;
  }
  return final; // solo si el redondeo deja el último punto un poco más allá del trayecto
}

/** `n` puntos a la misma distancia por el trayecto: así anda igual de rápido en la curva y en la recta. */
export function aIgualDistancia(puntos: readonly Punto[], n: number): Punto[] {
  const total = puntos.slice(1).reduce((suma, b, i) => suma + distancia(puntos[i] ?? b, b), 0);
  const final = puntos.at(-1);
  if (total === 0 || !final) return [...puntos];
  return [...Array.from({ length: n - 1 }, (_, i) => enElTrayecto(puntos, (total * i) / (n - 1), final)), final];
}
