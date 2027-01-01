import type { Animacion, Contenido, Etapa } from './contenido';
import { leer, type Archivos } from './leer';

/** La lección se lee de arriba abajo, y cada paso de la pieza se ve donde se explica. */
export type Trozo = { tipo: 'texto'; texto: string } | { tipo: 'paso'; animacion: Animacion };

/** Una marca como `{{paso 2}}`, sola en su línea. */
const PASO = /^\{\{paso (\d)\}\}$/m;

const listar = (numeros: readonly number[]) => numeros.join(', ') || 'nada';

export function trocear(lectura: string, animaciones: readonly Animacion[]): Trozo[] {
  return lectura.split(PASO).flatMap((parte, i): Trozo[] => { // texto, número, texto, número…
    if (i % 2 === 0) return parte.trim() ? [{ tipo: 'texto', texto: parte.trim() }] : [];
    return animaciones.filter((a) => a.numero === Number(parte)).map((animacion) => ({ tipo: 'paso', animacion }));
  });
}

function leerConTexto(archivos: Archivos, ruta: string): string {
  const lectura = leer(archivos, ruta);
  if (lectura.trim() === '') throw new Error(`${ruta} está vacío`);
  return lectura;
}

/** La pieza se cuenta entera y en orden a lo largo de las lecciones de su etapa. */
function revisarEtapa({ id, pasos, pieza }: Etapa, archivos: Archivos): void {
  const lecturas = pasos.filter((p) => p.tipo === 'leccion').map((p) => leerConTexto(archivos, p.archivo));
  const piden = lecturas.flatMap((lectura) => lectura.split(PASO).filter((_, i) => i % 2 === 1).map(Number));
  const tiene = pieza?.pasos.map((_, i) => i + 1) ?? [];
  if (listar(piden) !== listar(tiene)) throw new Error(`${id}: las lecciones piden ${listar(piden)} y la pieza tiene ${listar(tiene)}`);
}

/** Lo que solo se sabe leyendo todas las lecciones. La app las descarga de una en una, así que esto lo pasan las pruebas. */
export function revisarLecciones({ etapas, formaciones }: Contenido, archivos: Archivos): void {
  for (const etapa of etapas) revisarEtapa(etapa, archivos);
  for (const tema of formaciones.flatMap((f) => f.tramos.flatMap((t) => t.temas))) leerConTexto(archivos, tema.archivo);
}
