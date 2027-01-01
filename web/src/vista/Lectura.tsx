import { useCallback, type ReactNode } from 'react';
import { leerLeccion } from '../borde/archivos';
import { Carga } from './Carga';

/** El texto de una lección, que se descarga al abrirla. */
export function Lectura({ archivo, children }: { archivo: string; children: (lectura: string) => ReactNode }) {
  const cargar = useCallback(() => leerLeccion(archivo), [archivo]);
  return <Carga cargar={cargar}>{children}</Carga>;
}
