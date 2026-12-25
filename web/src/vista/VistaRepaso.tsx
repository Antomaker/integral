import type { Banco } from '../dominio/contenido';
import { direccion } from '../dominio/direccion';
import type { Intento } from '../dominio/progreso';
import { contarPendientes, contarVistas, type Ficha } from '../dominio/repaso';

type Props = { bancos: readonly Banco[]; fichas: readonly Ficha[]; intentos: readonly Intento[]; ahora: number };

export function VistaRepaso({ bancos, fichas, intentos, ahora }: Props) {
  const pendientes = contarPendientes(fichas, intentos, ahora);
  return (
    <main className="repaso">
      <h1>Repaso</h1>
      <section className="hoy">
        <h2>{pendientes === 0 ? 'Nada pendiente ahora' : `${pendientes} ${pendientes === 1 ? 'concepto pendiente' : 'conceptos pendientes'}`}</h2>
        {pendientes === 0
          ? <p>Lo que practiques volverá aquí cuando toque.</p>
          : <a className="boton" href={direccion({ tipo: 'hoy' })}>Empezar repaso</a>}
      </section>
      <h2>Practicar por tema</h2>
      <ul className="bancos">
        {bancos.map((banco) => <FilaDeBanco key={banco.id} banco={banco} vistas={contarVistas(fichas.filter((f) => f.banco === banco.id), intentos)} />)}
      </ul>
    </main>
  );
}

function FilaDeBanco({ banco, vistas }: { banco: Banco; vistas: number }) {
  const total = banco.preguntas.length;
  return (
    <li>
      <h3>{banco.titulo}</h3>
      <progress value={vistas} max={total} aria-label={`${vistas} de ${total} preguntas respondidas`} />
      <small>{vistas} de {total}</small>
      <a href={direccion({ tipo: 'practica', banco: banco.id })} aria-label={`Practicar ${banco.titulo}`}>Practicar</a>
      {banco.simulacro && (
        <a href={direccion({ tipo: 'simulacro', banco: banco.id })} aria-label={`Simulacro de ${banco.titulo}: ${banco.simulacro.preguntas} preguntas, ${banco.simulacro.minutos} min`}>
          Simulacro, {banco.simulacro.minutos} min
        </a>
      )}
    </li>
  );
}
