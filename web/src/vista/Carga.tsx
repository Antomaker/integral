import { useEffect, useState, type ReactNode } from 'react';

type Estado<T> = { tipo: 'cargando' } | { tipo: 'lista'; valor: T } | { tipo: 'fallo' };

/** Lo que se descarga al abrirlo. `cargar` tiene que ser la misma función en cada dibujado. */
export function Carga<T>({ cargar, children }: { cargar: () => Promise<T>; children: (valor: T) => ReactNode }) {
  const [estado, setEstado] = useState<Estado<T>>({ tipo: 'cargando' });
  useEffect(() => {
    let vigente = true;
    const poner = (nuevo: Estado<T>) => { if (vigente) setEstado(nuevo); };
    cargar().then((valor) => poner({ tipo: 'lista', valor }), () => poner({ tipo: 'fallo' }));
    return () => { vigente = false; };
  }, [cargar]);
  if (estado.tipo === 'lista') return children(estado.valor);
  return estado.tipo === 'fallo' ? <Fallo /> : <p role="status">Cargando…</p>;
}

/** Recargar sirve también si se publicó otra versión y el archivo cambió de nombre. */
function Fallo() {
  return (
    <div role="alert">
      <p>No se ha podido descargar. Comprueba la conexión.</p>
      <button type="button" className="boton suave" onClick={() => window.location.reload()}>Recargar la página</button>
    </div>
  );
}
