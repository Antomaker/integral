import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import type { Almacen } from '../borde/almacen';
import { sinRequisitos } from '../dominio/acceso';
import type { Contenido } from '../dominio/contenido';
import { conIntro } from '../dominio/intro';
import { direccion, esDeFormacion, leerDireccion, type Pantalla } from '../dominio/direccion';
import { superadas, type Intento } from '../dominio/progreso';
import { contarPendientes, fichasDe, siguienteNueva, siguientePendiente, type Ficha } from '../dominio/repaso';
import { Aviso } from './Aviso';
import { Inicio } from './Inicio';
import { Intro } from './Intro';
import { Mapa } from './Mapa';
import { MiProgreso } from './MiProgreso';
import { PantallaDeFormacion } from './PantallaDeFormacion';
import { Sesion } from './Sesion';
import { useAcceso, type Acceso } from './useAcceso';
import { useAhora } from './useAhora';
import { useEstudio, type Estudio } from './useEstudio';
import { useIntro } from './useIntro';
import { VistaEtapa, type Registrar } from './VistaEtapa';
import { VistaCiudad } from './VistaCiudad';
import { VistaEmpleo } from './VistaEmpleo';
import { VistaPieza } from './VistaPieza';
import { VistaRepaso } from './VistaRepaso';
import { VistaSimulacro } from './VistaSimulacro';

function suscribirDireccion(avisar: () => void): () => void {
  window.addEventListener('hashchange', avisar);
  return () => window.removeEventListener('hashchange', avisar);
}

/** Al cambiar de pantalla, quien usa teclado o lector empieza por el título nuevo. Al abrir la app no se mueve el foco. */
function useAnunciarPantalla(actual: string): void {
  const anterior = useRef(actual);
  useEffect(() => {
    const titulo = document.querySelector('h1');
    if (titulo) document.title = `${titulo.textContent} · Integral`;
    if (titulo && anterior.current !== actual) {
      titulo.tabIndex = -1;
      titulo.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    anterior.current = actual;
  }, [actual]);
}

export function App({ contenido: original, almacen }: { contenido: Contenido; almacen: Almacen }) {
  const acceso = useAcceso();
  const contenido = useMemo(() => (acceso.abierto ? sinRequisitos(original) : original), [acceso.abierto, original]);
  const estudio = useEstudio();
  const { vista, terminar } = useIntro();
  const pantalla = conIntro(leerDireccion(useSyncExternalStore(suscribirDireccion, () => window.location.hash)), vista);
  useAnunciarPantalla(direccion(pantalla));
  const intentos = useSyncExternalStore(almacen.suscribir, almacen.leer);
  const hechas = useMemo(() => superadas(intentos), [intentos]);
  const fichas = useMemo(() => fichasDe(contenido), [contenido]);
  const ahora = useAhora(60_000);

  const registrar: Registrar = (actividad, acierto, confianza) =>
    almacen.guardar([{ id: crypto.randomUUID(), actividad, fecha: new Date().toISOString(), acierto, ...(confianza && { confianza }) }]);

  if (pantalla.tipo === 'intro') return <Intro terminar={terminar} />;
  return (
    <>
      <header className="cabecera">
        <a href={direccion({ tipo: 'inicio' })}>Integral</a>
        <a href={direccion({ tipo: 'empleo' })}>Puestos</a>
        <EnlaceRepaso pendientes={contarPendientes(fichas, intentos, ahora)} />
        <MiProgreso almacen={almacen} />
      </header>
      <Cuerpo {...{ pantalla, contenido, acceso, estudio, hechas, registrar, fichas, intentos, ahora }} guardar={almacen.guardar} />
    </>
  );
}

function EnlaceRepaso({ pendientes }: { pendientes: number }) {
  return (
    <a href={direccion({ tipo: 'repaso' })} aria-label={pendientes === 0 ? 'Repaso' : `Repaso, ${pendientes} pendientes`}>
      Repaso{pendientes > 0 && <span className="cuenta">{pendientes}</span>}
    </a>
  );
}

export type CuerpoProps = {
  pantalla: Exclude<Pantalla, { tipo: 'intro' }>;
  contenido: Contenido;
  acceso: Acceso;
  estudio: Estudio;
  hechas: ReadonlySet<string>;
  registrar: Registrar;
  fichas: readonly Ficha[];
  intentos: readonly Intento[];
  ahora: number;
  guardar: Almacen['guardar'];
};

function Cuerpo(props: CuerpoProps) {
  const { pantalla, contenido, hechas, intentos, ahora } = props;
  if (esDeFormacion(pantalla)) return <PantallaDeFormacion {...props} pantalla={pantalla} />;
  if ('banco' in pantalla) return <PantallaDeBanco {...props} pantalla={pantalla} />;
  switch (pantalla.tipo) {
    case 'inicio':
      return <Inicio contenido={contenido} hechas={hechas} estudio={props.estudio} />;
    case 'mapa':
      return <Mapa {...{ contenido, hechas, intentos, ahora }} />;
    case 'empleo':
      return <VistaEmpleo empleo={contenido.empleo} elegido={pantalla.puesto} hechas={hechas} />;
    case 'ciudad':
      return <VistaCiudad contenido={contenido} hechas={hechas} elegidas={props.estudio.elegidas} acceso={props.acceso} />;
    case 'pieza':
      return <VistaPieza id={pantalla.etapa} contenido={contenido} hechas={hechas} />;
    case 'etapa':
      return <PantallaDeEtapa {...props} pantalla={pantalla} />;
    default:
      return <PantallaDeRepaso {...props} pantalla={pantalla} />;
  }
}

function PantallaDeRepaso({ pantalla, contenido, registrar, fichas, intentos, ahora }: CuerpoProps & { pantalla: { tipo: 'repaso' | 'hoy' } }) {
  if (pantalla.tipo === 'repaso') return <VistaRepaso bancos={contenido.bancos} {...{ fichas, intentos, ahora }} />;
  return (
    <Sesion titulo="Repaso de hoy" alAcabar="Nada pendiente. Lo que acabas de repasar volverá cuando toque."
      elegir={() => siguientePendiente(fichas, intentos, ahora)} registrar={registrar} />
  );
}

function PantallaDeEtapa({ pantalla, contenido, hechas, registrar }: CuerpoProps & { pantalla: Extract<Pantalla, { paso: string }> }) {
  const etapa = contenido.etapas.find((e) => e.id === pantalla.etapa);
  if (!etapa) return <Aviso titulo="Esa etapa no existe" texto="Puede que el contenido haya cambiado." />;
  return <VistaEtapa paso={pantalla.paso} {...{ etapa, contenido, hechas, registrar }} />;
}

type BancoProps = CuerpoProps & { pantalla: Extract<Pantalla, { banco: string }> };

function PantallaDeBanco({ pantalla, contenido, registrar, fichas, intentos, ahora, guardar }: BancoProps) {
  const banco = contenido.bancos.find((b) => b.id === pantalla.banco);
  if (banco && pantalla.tipo === 'practica') {
    const suyas = fichas.filter((f) => f.banco === banco.id);
    return (
      <Sesion key={banco.id} titulo={`Practicar ${banco.titulo}`} alAcabar="Ya has respondido todas. Las que falles o dudes volverán en el repaso."
        elegir={() => siguientePendiente(suyas, intentos, ahora) ?? siguienteNueva(suyas, intentos)} registrar={registrar} />
    );
  }
  if (banco?.simulacro && pantalla.tipo === 'simulacro') {
    return (
      <VistaSimulacro key={banco.id} banco={{ ...banco, simulacro: banco.simulacro }} titulo={`Simulacro de ${banco.titulo}`} detalle=""
        volver={{ href: direccion({ tipo: 'repaso' }), texto: 'Repaso' }} guardar={(nota) => guardar(nota.intentos)} />
    );
  }
  return <Aviso titulo="Ese banco no existe" texto="Puede que el contenido haya cambiado." />;
}
