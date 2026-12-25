import { direccion } from '../dominio/direccion';
import { estadoDePuesto, parteHecha, type Empleo, type Parte, type PasoDePuesto, type Puesto } from '../dominio/empleo';
import { primerPaso } from '../dominio/progreso';
import { Aviso } from './Aviso';
import { BuscadorDeVacantes } from './BuscadorDeVacantes';

type Hechas = { hechas: ReadonlySet<string> };

const fechaLarga = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' });

/** Qué aprender para un puesto, según lo que piden las ofertas leídas. Se ve uno cada vez. */
export function VistaEmpleo({ empleo, elegido, hechas }: { empleo: Empleo | undefined; elegido: string | undefined } & Hechas) {
  if (!empleo) return <Aviso titulo="Aún no hay datos de ofertas" texto="Se leen con «node herramientas/mercado.mjs», desde la carpeta integral." />;
  const puesto = elegido === undefined ? empleo.puestos[0] : empleo.puestos.find((p) => p.id === elegido);
  if (!puesto) return <Aviso titulo="Ese puesto no existe" texto="Puede que el contenido haya cambiado." />;
  return (
    <main className="empleo">
      <div className="intro">
        <h1>Prepárate para un puesto</h1>
        <p>Según {empleo.ofertas} ofertas de <a href={empleo.enlace}>{empleo.fuente}</a>, contadas el {fechaLarga.format(new Date(empleo.fecha))}.</p>
      </div>
      <nav className="pestanas" aria-label="Puestos">
        {empleo.puestos.map(({ id, titulo }) => <a key={id} href={direccion({ tipo: 'empleo', puesto: id })} aria-current={id === puesto.id ? 'page' : undefined}>{titulo}</a>)}
      </nav>
      <SeccionDePuesto key={puesto.id} {...{ puesto, hechas }} />
    </main>
  );
}

function SeccionDePuesto({ puesto, hechas }: { puesto: Puesto } & Hechas) {
  const { hechas: llevas, total, siguiente } = estadoDePuesto(puesto, hechas);
  return (
    <div className="puesto">
      <section className="hoy">
        <h2>{puesto.titulo}</h2>
        <small>{llevas} de {total} partes hechas</small>
        {siguiente && <a className="boton" href={lugar(siguiente, hechas)}>Sigue por: {siguiente.titulo}</a>}
      </section>
      <section>
        <h3>Qué aprender, en orden</h3>
        <ol>{puesto.pasos.map((paso) => <Paso key={paso.titulo} abierto={siguiente !== undefined && paso.partes.includes(siguiente)} {...{ paso, hechas }} />)}</ol>
        <details>
          <summary>También lo piden, y aquí aún no se enseña</summary>
          <p>{puesto.faltan.map((p) => `${p.nombre} (${p.porcentaje} %)`).join(', ')}.</p>
        </details>
      </section>
      <section>
        <h3>Vacantes abiertas ahora</h3>
        <p>{puesto.deEntrada} de cada {puesto.ofertas} ofertas eran para empezar.</p>
        <BuscadorDeVacantes consulta={puesto.consulta} />
        <details>
          <summary>Qué buscar en LinkedIn</summary>
          <ul className="busquedas">{puesto.buscar.map((b) => <li key={b}><code>{b}</code></li>)}</ul>
        </details>
      </section>
    </div>
  );
}

function Paso({ paso, abierto, hechas }: { paso: PasoDePuesto; abierto: boolean } & Hechas) {
  const llevas = paso.partes.filter((parte) => parteHecha(parte, hechas)).length;
  return (
    <li>
      <details open={abierto}>
        <summary><h4>{paso.titulo}</h4> <small>{llevas} de {paso.partes.length} · lo pide el {paso.porcentaje} %</small></summary>
        <ul>
          {paso.partes.map((parte) => {
            const hecha = parteHecha(parte, hechas);
            return <li key={parte.id}><a href={lugar(parte, hechas)} aria-label={hecha ? `${parte.titulo}, hecho` : parte.titulo}>{hecha && '✓ '}{parte.titulo}</a></li>;
          })}
        </ul>
      </details>
    </li>
  );
}

const lugar = (parte: Parte, hechas: ReadonlySet<string>) =>
  direccion(parte.tipo === 'tramo' ? { tipo: 'formacion', formacion: parte.formacion } : { tipo: 'etapa', etapa: parte.id, paso: primerPaso(parte.etapa, hechas) });
