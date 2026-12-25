export type PantallaDeFormacion =
  | { tipo: 'formacion'; formacion: string }
  | { tipo: 'tema' | 'practicar'; formacion: string; tema: string }
  | { tipo: 'examen'; tramo: string };
export type Pantalla =
  | { tipo: 'intro' }
  | { tipo: 'inicio' | 'mapa' | 'ciudad' }
  | { tipo: 'empleo'; puesto?: string }
  | { tipo: 'repaso' | 'hoy' }
  | { tipo: 'practica' | 'simulacro'; banco: string }
  | { tipo: 'pieza'; etapa: string }
  | { tipo: 'etapa'; etapa: string; paso: string }
  | PantallaDeFormacion;

export const esDeFormacion = (pantalla: Pantalla): pantalla is PantallaDeFormacion => 'formacion' in pantalla || 'tramo' in pantalla;

export function direccion(pantalla: Pantalla): string {
  if (esDeFormacion(pantalla)) return direccionDeFormacion(pantalla);
  switch (pantalla.tipo) {
    case 'inicio': return '#/';
    case 'mapa': return '#/tienda';
    case 'empleo': return pantalla.puesto === undefined ? '#/empleo' : `#/empleo/${pantalla.puesto}`;
    case 'pieza': return `#/ciudad/${pantalla.etapa}`;
    case 'etapa': return `#/etapa/${pantalla.etapa}/${pantalla.paso}`;
    default: return 'banco' in pantalla ? `#/${pantalla.tipo}/${pantalla.banco}` : `#/${pantalla.tipo}`;
  }
}

function direccionDeFormacion(pantalla: PantallaDeFormacion): string {
  if (pantalla.tipo === 'examen') return `#/examen/${pantalla.tramo}`;
  const formacion = `#/${pantalla.tipo}/${pantalla.formacion}`;
  return 'tema' in pantalla ? `${formacion}/${pantalla.tema}` : formacion;
}

const FORMAS: [RegExp, (a: string, b: string) => Pantalla][] = [
  [/^#\/intro$/, () => ({ tipo: 'intro' })],
  [/^#\/empleo$/, () => ({ tipo: 'empleo' })],
  [/^#\/empleo\/([^/]+)$/, (puesto) => ({ tipo: 'empleo', puesto })],
  [/^#\/tienda$/, () => ({ tipo: 'mapa' })],
  [/^#\/formacion\/([^/]+)$/, (formacion) => ({ tipo: 'formacion', formacion })],
  [/^#\/tema\/([^/]+)\/([^/]+)$/, (formacion, tema) => ({ tipo: 'tema', formacion, tema })],
  [/^#\/practicar\/([^/]+)\/([^/]+)$/, (formacion, tema) => ({ tipo: 'practicar', formacion, tema })],
  [/^#\/examen\/([^/]+)$/, (tramo) => ({ tipo: 'examen', tramo })],
  [/^#\/repaso$/, () => ({ tipo: 'repaso' })],
  [/^#\/hoy$/, () => ({ tipo: 'hoy' })],
  [/^#\/ciudad$/, () => ({ tipo: 'ciudad' })],
  [/^#\/ciudad\/([^/]+)$/, (etapa) => ({ tipo: 'pieza', etapa })],
  [/^#\/practica\/([^/]+)$/, (banco) => ({ tipo: 'practica', banco })],
  [/^#\/simulacro\/([^/]+)$/, (banco) => ({ tipo: 'simulacro', banco })],
  [/^#\/etapa\/([^/]+)\/([^/]+)$/, (etapa, paso) => ({ tipo: 'etapa', etapa, paso })],
];

export function leerDireccion(hash: string): Pantalla {
  for (const [forma, pantalla] of FORMAS) {
    const partes = forma.exec(hash);
    if (partes) return pantalla(String(partes[1]), String(partes[2]));
  }
  return { tipo: 'inicio' };
}
