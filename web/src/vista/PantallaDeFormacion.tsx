import type { PantallaDeFormacion as Pantalla } from '../dominio/direccion';
import type { CuerpoProps } from './App';
import { Aviso } from './Aviso';
import { VistaExamen } from './VistaExamen';
import { VistaFormacion } from './VistaFormacion';
import { Practica, VistaTema } from './VistaTema';

type Props = Omit<CuerpoProps, 'pantalla'> & { pantalla: Pantalla };

export function PantallaDeFormacion(props: Props) {
  const { pantalla, contenido, hechas } = props;
  if (pantalla.tipo === 'examen') return <PantallaDeExamen {...props} id={pantalla.tramo} />;
  const formacion = contenido.formaciones.find((f) => f.id === pantalla.formacion);
  if (!formacion) return <NoExiste />;
  if (pantalla.tipo === 'formacion') return <VistaFormacion formacion={formacion} hechas={hechas} intentos={props.intentos} ahora={props.ahora} />;
  const tema = formacion.tramos.flatMap((t) => t.temas).find((t) => t.id === pantalla.tema);
  if (!tema) return <NoExiste />;
  const Vista = pantalla.tipo === 'tema' ? VistaTema : Practica;
  return <Vista key={tema.id} {...props} {...{ formacion, tema }} />;
}

function PantallaDeExamen({ id, ...props }: Props & { id: string }) {
  const formacion = props.contenido.formaciones.find((f) => f.tramos.some((t) => t.id === id));
  const tramo = formacion?.tramos.find((t) => t.id === id);
  return formacion && tramo ? <VistaExamen key={id} {...props} {...{ formacion, tramo }} /> : <NoExiste />;
}

const NoExiste = () => <Aviso titulo="Ese camino no existe" texto="Puede que el contenido haya cambiado." />;
