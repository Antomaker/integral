import { modeloDeEscudo } from '../borde/modelos';
import type { Contenido } from '../dominio/contenido';
import { direccion } from '../dominio/direccion';
import { empezada, enEstudio } from '../dominio/estudio';
import { estadoDeTramo, porDondeSeguir, porGrupo, type Formacion } from '../dominio/formacion';
import { estadoDeEtapa } from '../dominio/progreso';
import { Invitacion } from './Constructor';
import { ObjetoCercano } from './ObjetoCercano';
import type { Estudio } from './useEstudio';

type Hechas = { hechas: ReadonlySet<string> };
type Props = { contenido: Contenido } & Hechas;

/** Una sola acción principal, por dónde seguir; el resto se elige con calma, por grupos. */
export function Inicio({ contenido, hechas, estudio }: Props & { estudio: Estudio }) {
  return (
    <main className="inicio">
      <header className="portada">
        <h1>Elige qué aprender</h1>
        <p className="autor">Soy <a href="https://github.com/Antomaker">Antonio De Lavalle</a> y creé Integral para que aprendas construyendo. ¿Empezamos?</p>
        <Invitacion />
      </header>
      <Seguir formaciones={contenido.formaciones} hechas={hechas} elegidas={estudio.elegidas} />
      <div className="grupos">
        {porGrupo(contenido.formaciones).map(({ grupo, formaciones }) => (
          <section key={grupo}>
            <h2>{grupo}</h2>
            {formaciones.map((formacion) => <Tecnologia key={formacion.id} {...{ formacion, hechas, estudio }} />)}
          </section>
        ))}
      </div>
      <PonloAPrueba {...{ contenido, hechas }} />
      <p><a href={direccion({ tipo: 'intro' })}>Ver la historia de la ciudad</a></p>
    </main>
  );
}

function Seguir({ formaciones, hechas, elegidas }: { formaciones: readonly Formacion[]; elegidas: readonly string[] } & Hechas) {
  const lugar = porDondeSeguir(enEstudio(formaciones, elegidas, hechas), hechas) ?? porDondeSeguir(formaciones, hechas);
  if (!lugar) return null;
  const titulo = `${lugar.formacion.titulo} · ${lugar.tramo.titulo}`;
  const accion = lugar.empezado ? 'Seguir' : 'Empezar';
  return (
    <section className="hoy">
      <h2>{titulo}</h2>
      <a className="boton" href={direccion({ tipo: 'formacion', formacion: lugar.formacion.id })} aria-label={`${accion}: ${titulo}`}>{accion}</a>
    </section>
  );
}

function PonloAPrueba({ contenido: { etapas }, hechas }: Props) {
  const completas = etapas.filter((e) => estadoDeEtapa(e, etapas, hechas).tipo === 'completa').length;
  return (
    <section className="prueba">
      <h2>Ponlo a prueba</h2>
      <a className="casilla" href={direccion({ tipo: 'empleo' })}>
        <h3>Prepárate para un puesto</h3>
        <p>Qué aprender y dónde aplicar.</p>
      </a>
      <a className="casilla" href={direccion({ tipo: 'mapa' })}>
        <h3>Desafío final: construye una tienda</h3>
        <p>Una aplicación entera con todo lo aprendido.</p>
        <small>{completas} de {etapas.length} etapas</small>
      </a>
    </section>
  );
}

function Tecnologia({ formacion, hechas, estudio }: { formacion: Formacion; estudio: Estudio } & Hechas) {
  const { id, titulo, resumen, tramos } = formacion;
  const estados = tramos.map((tramo) => ({ tramo, ...estadoDeTramo(tramo, hechas) }));
  const ganados = estados.filter((e) => e.tipo === 'ganado').length;
  const actual = estados.find((e) => e.tipo !== 'ganado') ?? estados.at(-1);
  return (
    <article className="casilla">
      <h3><a href={direccion({ tipo: 'formacion', formacion: id })}>{titulo}</a></h3>
      {empezada(formacion, hechas)
        ? <small>{ganados} de {tramos.length} escudos</small>
        : <BotonEstudiar titulo={titulo} elegida={estudio.elegidas.includes(id)} alternar={() => estudio.alternar(id)} />}
      <p>{resumen}</p>
      {actual && actual.avance > 0 && (
        <ObjetoCercano modelo={modeloDeEscudo(actual.tramo.id)} titulo={actual.tramo.titulo} avance={actual.avance}
          etiqueta={`Escudo de ${titulo}: ${actual.tramo.titulo}`} href={direccion({ tipo: 'examen', tramo: actual.tramo.id })} />
      )}
    </article>
  );
}

/** Lo que se elige es lo que se construye en la ciudad. */
function BotonEstudiar({ titulo, elegida, alternar }: { titulo: string; elegida: boolean; alternar: () => void }) {
  return <button className="estudiar" type="button" aria-pressed={elegida} aria-label={`Estudiar ${titulo}`} onClick={alternar}>{elegida ? '✓ Estudiando' : 'Estudiar'}</button>;
}
