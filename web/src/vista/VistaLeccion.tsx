import type { Animacion, Etapa, Leccion } from '../dominio/contenido';
import { direccion } from '../dominio/direccion';
import { trocear, type Trozo } from '../dominio/lecciones';
import { Lectura } from './Lectura';
import { PasoAnimado } from './Maqueta';
import { Texto } from './Texto';

export function VistaLeccion({ leccion, etapa }: { leccion: Leccion; etapa: Etapa }) {
  return <Lectura archivo={leccion.archivo}>{(lectura) => <Trozos trozos={trocear(lectura, leccion.animaciones)} etapa={etapa} />}</Lectura>;
}

function Trozos({ trozos, etapa }: { trozos: readonly Trozo[]; etapa: Etapa }) {
  const total = etapa.pieza?.pasos.length ?? 0;
  return (
    <div className="leccion">
      {trozos.map((trozo, i) => trozo.tipo === 'texto'
        ? <Texto key={i}>{trozo.texto}</Texto>
        : <PasoLeido key={i} animacion={trozo.animacion} total={total} />)}
      {trozos.some((t) => t.tipo === 'paso') && <p><a href={direccion({ tipo: 'pieza', etapa: etapa.id })}>Lo que cede y su documentación oficial</a></p>}
    </div>
  );
}

function PasoLeido({ animacion, total }: { animacion: Animacion; total: number }) {
  const { numero, paso } = animacion;
  return (
    <section className="leido" aria-label={`Paso ${numero} de ${total}`}>
      <small>En 3D · paso {numero} de {total}</small>
      <h3>{paso.titulo}</h3>
      <Texto>{paso.texto}</Texto>
      <PasoAnimado animacion={animacion} />
    </section>
  );
}
