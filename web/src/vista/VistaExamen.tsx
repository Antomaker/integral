import type { Almacen } from '../borde/almacen';
import { modeloDeEscudo } from '../borde/modelos';
import { direccion } from '../dominio/direccion';
import { aprobado, estadoDeTramo, examenDe, preguntasParaExamen, sello, type Formacion, type Tramo } from '../dominio/formacion';
import type { Intento } from '../dominio/progreso';
import type { Nota } from '../dominio/simulacro';
import { reaccionA } from '../dominio/personaje';
import { Constructor } from './Constructor';
import { ObjetoCercano } from './ObjetoCercano';
import { VistaSimulacro } from './VistaSimulacro';

type Props = { formacion: Formacion; tramo: Tramo; hechas: ReadonlySet<string>; intentos: readonly Intento[]; guardar: Almacen['guardar'] };

export function VistaExamen({ formacion, tramo, hechas, intentos, guardar }: Props) {
  const estado = estadoDeTramo(tramo, hechas);
  const volver = { href: direccion({ tipo: 'formacion', formacion: formacion.id }), texto: formacion.titulo };
  if (estado.tipo === 'practica') {
    return (
      <main className="sesion">
        <a href={volver.href}>← {volver.texto}</a>
        <h1>Escudo: {tramo.titulo}</h1>
        <p>El examen se abre cuando hayas practicado todos los temas. Te falta:</p>
        <ul>{estado.faltan.map((t) => <li key={t.id}><a href={direccion({ tipo: 'tema', formacion: formacion.id, tema: t.id })}>{t.titulo}</a></li>)}</ul>
      </main>
    );
  }
  const examen = examenDe(tramo);
  const vistas = new Set(intentos.map((i) => i.actividad));
  return (
    <VistaSimulacro banco={examen} titulo={`Examen: ${tramo.titulo}`} volver={volver} detalle="Con 8 de cada 10 ganas el escudo. Si no llegas, puedes repetirlo."
      candidatas={() => preguntasParaExamen(examen, vistas, Math.random)}
      guardar={(nota) => guardar([...nota.intentos, veredicto(tramo.id, nota)])}
      premio={(nota) => <Premio {...{ formacion, tramo, nota }} />} />
  );
}

const veredicto = (tramo: string, nota: Nota): Intento =>
  ({ id: crypto.randomUUID(), actividad: sello(tramo), fecha: new Date().toISOString(), acierto: aprobado(nota) });

function Premio({ formacion, tramo, nota }: { formacion: Formacion; tramo: Tramo; nota: Nota }) {
  const reaccion = reaccionA({ id: `${tramo.id}-${nota.aciertos}`, acierto: aprobado(nota) }, 'termina');
  if (!aprobado(nota)) return <><Constructor {...reaccion} /><p>Todavía no. Repasa abajo lo que fallaste y vuelve a intentarlo.</p></>;
  return (
    <div className="premio">
      <ObjetoCercano modelo={modeloDeEscudo(tramo.id)} titulo={tramo.titulo} avance={1} etiqueta={`Escudo ganado: ${tramo.titulo}`} href={direccion({ tipo: 'formacion', formacion: formacion.id })} />
      <Constructor {...reaccion} />
      <p><strong>Escudo ganado: {tramo.titulo}.</strong> Acredita lo que demuestras en esta app; no es un título oficial.</p>
    </div>
  );
}
