import { useCallback, useEffect, useRef, useState } from 'react';
import { modeloDePieza } from '../borde/modelos';
import type { Animacion } from '../dominio/contenido';
import { useEscena } from './useEscena';

/** Reproduce un paso de la pieza. Cambiar `vez` lo lanza de nuevo aunque sea el mismo. */
export function Maqueta({ animacion: { etapa, numero, paso }, vez }: { animacion: Animacion; vez: number }) {
  const abrir = useCallback(async (caja: HTMLElement) => (await import('../borde/escena')).abrirMaqueta(caja, modeloDePieza(etapa)), [etapa]);
  const [caja, estado] = useEscena(abrir);
  useEffect(() => {
    if (estado.tipo === 'lista') estado.escena.mostrar(`paso-${numero}`, paso.rotulos);
  }, [estado, numero, paso, vez]);
  return (
    <>
      <div className="escena" ref={caja} aria-hidden />
      {estado.tipo === 'sin3d' && <p>Este navegador no puede dibujar en 3D. Los pasos se pueden leer igual.</p>}
    </>
  );
}

/** Un paso junto al texto que lo explica. No dibuja nada hasta que se pide. */
export function PasoAnimado({ animacion }: { animacion: Animacion }) {
  const [vez, setVez] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const abierto = vez > 0;
  useEffect(() => {
    if (abierto) caja.current?.scrollIntoView({ block: 'nearest' });
  }, [abierto]);
  return (
    <div className="animado" ref={caja}>
      <button type="button" className="boton suave" onClick={() => setVez(vez + 1)}>{abierto ? 'Ver otra vez' : 'Ver este paso'}</button>
      {abierto && <Maqueta {...{ animacion, vez }} />}
    </div>
  );
}
