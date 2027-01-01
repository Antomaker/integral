import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { PostgreSQL, sql } from '@codemirror/lang-sql';
import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import type { Reto } from '../dominio/contenido';
import { useOscuro } from './useOscuro';

// El componente deja aria-label en su contenedor; el nombre hace falta en el campo donde se escribe.
const nombre = EditorView.contentAttributes.of({ 'aria-label': 'Tu código' });
const EXTENSIONES = { java: [java(), nombre], sql: [sql({ dialect: PostgreSQL }), nombre], mongo: [javascript(), nombre] };

type Props = { lenguaje: Reto['tipo']; codigo: string; cambiar: (codigo: string) => void };

/** Pesa más que el resto de la app: solo se descarga al abrir un reto. */
export function Editor({ lenguaje, codigo, cambiar }: Props) {
  const oscuro = useOscuro();
  return <CodeMirror value={codigo} onChange={cambiar} extensions={EXTENSIONES[lenguaje]} theme={oscuro ? 'dark' : 'light'} indentWithTab={false} minHeight="220px" />;
}
