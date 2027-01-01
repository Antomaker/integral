import { direccion } from '../dominio/direccion';
import { practicaDe, type Formacion, type TemaDeFormacion } from '../dominio/formacion';
import { siguienteNueva, siguientePendiente, type Ficha } from '../dominio/repaso';
import type { Intento } from '../dominio/progreso';
import { Lectura } from './Lectura';
import { Sesion } from './Sesion';
import { Texto } from './Texto';
import type { Registrar } from './VistaEtapa';
import { Documentacion } from './VistaPregunta';

type Props = { formacion: Formacion; tema: TemaDeFormacion; hechas: ReadonlySet<string> };

export function VistaTema({ formacion, tema, hechas }: Props) {
  const { aciertos, meta } = practicaDe(tema, hechas);
  return (
    <main className="sesion">
      <a href={direccion({ tipo: 'formacion', formacion: formacion.id })}>← {formacion.titulo}</a>
      <h1>{tema.titulo}</h1>
      <Lectura archivo={tema.archivo}>{(lectura) => <Texto>{lectura}</Texto>}</Lectura>
      <Documentacion tema={tema} />
      {aciertos < meta
        ? <p><a className="boton" href={direccion({ tipo: 'practicar', formacion: formacion.id, tema: tema.id })}>Practicar: {aciertos} de {meta}</a></p>
        : <Despues {...{ formacion, tema, hechas }} />}
    </main>
  );
}

/** Qué toca tras un tema: el siguiente sin practicar de su tramo o, si no queda ninguno, el examen. */
export function Despues({ formacion, tema, hechas }: Props) {
  const tramo = formacion.tramos.find((t) => t.temas.some((x) => x.id === tema.id));
  const otro = tramo?.temas.find((t) => t.id !== tema.id && practicaDe(t, hechas).aciertos < practicaDe(t, hechas).meta);
  return (
    <>
      <p>Tema practicado. Lo que fallaste o dudaste volverá en el repaso.</p>
      {otro && <p><a className="boton" href={direccion({ tipo: 'tema', formacion: formacion.id, tema: otro.id })}>Siguiente: {otro.titulo}</a></p>}
      {!otro && tramo && <p><a className="boton" href={direccion({ tipo: 'examen', tramo: tramo.id })}>Ir al examen: {tramo.titulo}</a></p>}
    </>
  );
}

type PracticaProps = Props & { fichas: readonly Ficha[]; intentos: readonly Intento[]; ahora: number; registrar: Registrar };

/** Termina al llegar a los aciertos que pide el tema: las preguntas que sobran se guardan para el examen. */
export function Practica({ formacion, tema, hechas, fichas, intentos, ahora, registrar }: PracticaProps) {
  const suyas = fichas.filter((f) => tema.preguntas.some((p) => p.id === f.pregunta.id));
  const { aciertos, meta } = practicaDe(tema, hechas);
  const elegir = () => {
    if (aciertos >= meta) return undefined;
    return siguientePendiente(suyas, intentos, ahora) ?? siguienteNueva(suyas, intentos) ?? suyas.find((f) => !hechas.has(f.pregunta.id));
  };
  return (
    <Sesion titulo={`Practicar ${tema.titulo}`} volver={{ href: direccion({ tipo: 'tema', formacion: formacion.id, tema: tema.id }), texto: tema.titulo }}
      marcador={`${aciertos} de ${meta} aciertos`} alAcabar={<Despues {...{ formacion, tema, hechas }} />} elegir={elegir} registrar={registrar} />
  );
}
