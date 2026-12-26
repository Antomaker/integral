import { useState } from 'react';
import { buscarVacantes, type Busqueda } from '../borde/ofertas';
import type { Vacante } from '../dominio/vacantes';

type Resultado = { buscado: string; busqueda: Busqueda };

const A_LA_VISTA = 10;
const fechaLarga = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' });

/** Consulta las vacantes abiertas solo cuando se pulsa. */
export function BuscadorDeVacantes({ consulta }: { consulta: string }) {
  const [texto, setTexto] = useState(consulta);
  const [buscando, setBuscando] = useState(false);
  const [resultado, setResultado] = useState<Resultado>();
  const buscado = texto.trim();

  async function buscar() {
    setBuscando(true);
    setResultado(undefined);
    setResultado({ buscado, busqueda: await buscarVacantes(buscado) });
    setBuscando(false);
  }

  return (
    <div className="vacantes">
      <form onSubmit={(e) => { e.preventDefault(); void buscar(); }}>
        <input type="search" aria-label="Qué buscar" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button className="boton suave" disabled={buscando || buscado === ''}>Buscar vacantes</button>
      </form>
      <p role="status">{buscando ? 'Buscando…' : resultado && resumen(resultado)}</p>
      {resultado?.busqueda.tipo === 'encontradas' && <Lista key={resultado.buscado} vacantes={resultado.busqueda.vacantes} />}
      <p><small>Se busca en Get on Board.</small></p>
    </div>
  );
}

function resumen({ buscado, busqueda }: Resultado): string {
  if (busqueda.tipo === 'sin-respuesta') return 'Get on Board no ha contestado. Prueba otra vez en un rato.';
  const { vacantes: { length }, hayMas } = busqueda;
  if (length === 0) return `Ninguna vacante con «${buscado}». Prueba con menos palabras: tienen que aparecer todas.`;
  const cuantas = `${length} ${length === 1 ? 'vacante' : 'vacantes'} con «${buscado}».`;
  return hayMas ? `${cuantas} Hay más en Get on Board: afina la búsqueda.` : cuantas;
}

function Lista({ vacantes }: { vacantes: readonly Vacante[] }) {
  const [todas, setTodas] = useState(false);
  const ocultas = todas ? 0 : vacantes.length - A_LA_VISTA;
  return (
    <>
      <ul>{vacantes.slice(0, todas ? undefined : A_LA_VISTA).map((v) => <Ficha key={v.id} vacante={v} />)}</ul>
      {ocultas > 0 && <button className="boton suave" onClick={() => setTodas(true)}>Ver las otras {ocultas}</button>}
    </>
  );
}

function Ficha({ vacante: { titulo, empresa, web, nivel, lugar, sueldo, publicada, aplicar } }: { vacante: Vacante }) {
  const datos = [nivel, lugar, sueldo && `US$ ${sueldo.minimo} a ${sueldo.maximo} al mes`, `publicada el ${fechaLarga.format(new Date(publicada))}`, 'Fuente: Get on Board'];
  return (
    <li>
      <strong>{titulo}</strong>
      <span>{empresa}{web && <> · <a href={web.enlace} target="_blank" rel="noreferrer">{web.dominio}</a></>}</span>
      <small>{datos.filter(Boolean).join(' · ')}</small>
      <a href={aplicar.enlace} target="_blank" rel="noreferrer" aria-label={`Ver y aplicar en ${aplicar.dominio}: ${titulo}`}>Ver y aplicar en {aplicar.dominio}</a>
    </li>
  );
}
