import { useState, type ChangeEvent } from 'react';
import type { Almacen } from '../borde/almacen';
import { direccion } from '../dominio/direccion';
import { exportar, importar } from '../dominio/respaldo';

export function MiProgreso({ almacen }: { almacen: Almacen }) {
  const [aviso, setAviso] = useState('');

  const descargar = () => {
    const url = URL.createObjectURL(new Blob([exportar(almacen.leer())], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: 'integral-progreso.json' }).click();
    URL.revokeObjectURL(url);
  };
  const cargar = async (evento: ChangeEvent<HTMLInputElement>) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    const leido = importar(await archivo.text());
    if (leido.ok) almacen.guardar(leido.intentos);
    setAviso(leido.ok ? `Recuperados ${leido.intentos.length} intentos.` : 'Ese archivo no es una copia de esta app. No ha cambiado nada.');
  };

  return (
    <details className="progreso">
      <summary>Mi progreso</summary>
      <div>
        <a href={direccion({ tipo: 'ciudad' })} onClick={(e) => e.currentTarget.closest('details')?.removeAttribute('open')}>Ver la ciudad que llevas</a>
        <p>Tu progreso vive en este navegador. Guarda una copia para no perderlo.</p>
        <button type="button" className="boton suave" onClick={descargar}>Guardar copia</button>
        <label className="boton suave">
          Recuperar copia
          <input type="file" accept="application/json,.json" onChange={(e) => void cargar(e)} />
        </label>
        <p role="status">{aviso}</p>
      </div>
    </details>
  );
}
