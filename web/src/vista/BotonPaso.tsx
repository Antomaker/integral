type Props = { texto: string; destino: number; total: number; ir: (indice: number) => void };

/** Sigue enfocable en los extremos: un botón deshabilitado perdería el foco del teclado. */
export function BotonPaso({ texto, destino, total, ir }: Props) {
  const fuera = destino < 0 || destino >= total;
  return (
    <button type="button" className="boton suave" aria-disabled={fuera} onClick={() => { if (!fuera) ir(destino); }}>{texto}</button>
  );
}
