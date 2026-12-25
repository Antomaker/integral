import { z } from 'zod';
import { barajar } from './barajar';
import type { PreguntaDeBanco } from './contenido';
import type { Examen } from './formacion';
import { leerJsonDudoso } from './json';
import type { Intento } from './progreso';

/** Todo lo que hace falta para seguir tras recargar. El orden de las opciones se guarda para que no cambie a mitad. */
const Simulacro = z.object({
  id: z.string().min(1),
  banco: z.string(),
  inicio: z.iso.datetime(),
  preguntas: z.array(z.object({ id: z.string(), opciones: z.array(z.string()) })),
  respuestas: z.record(z.string(), z.string()),
});
export type Simulacro = z.infer<typeof Simulacro>;

/** Reparte por turnos entre los temas, para que uno grande no ocupe todo el examen. */
export function sortear(banco: Examen, azar: () => number, { id, inicio }: { id: string; inicio: string }): Simulacro {
  const porTema = barajar(Object.keys(banco.temas), azar).map((tema) => barajar(banco.preguntas.filter((p) => p.tema === tema), azar));
  const porTurnos = porTema.flatMap((preguntas) => preguntas.map((pregunta, turno) => ({ pregunta, turno }))).toSorted((a, b) => a.turno - b.turno);
  const elegidas = porTurnos.slice(0, banco.simulacro.preguntas).map(({ pregunta }) => pregunta);
  return {
    id, inicio, banco: banco.id, respuestas: {},
    preguntas: barajar(elegidas, azar).map((p) => ({ id: p.id, opciones: barajar([p.correcta, ...p.distractores], azar) })),
  };
}

export const vence = (simulacro: Simulacro, banco: Examen) => Date.parse(simulacro.inicio) + banco.simulacro.minutos * 60_000;

export function responder(simulacro: Simulacro, pregunta: string, opcion: string): Simulacro {
  return { ...simulacro, respuestas: { ...simulacro.respuestas, [pregunta]: opcion } };
}

export type Nota = {
  aciertos: number;
  total: number;
  temas: { titulo: string; aciertos: number; total: number }[];
  falladas: { pregunta: PreguntaDeBanco; respuesta: string | undefined }[];
  intentos: Intento[];
};

export function corregir(simulacro: Simulacro, banco: Examen, fecha: string): Nota {
  const corregidas = simulacro.preguntas
    .flatMap(({ id }) => banco.preguntas.filter((p) => p.id === id))
    .map((pregunta) => {
      const respuesta = simulacro.respuestas[pregunta.id];
      return { pregunta, respuesta, acierto: respuesta === pregunta.correcta };
    });
  const contar = (lista: typeof corregidas) => ({ aciertos: lista.filter((c) => c.acierto).length, total: lista.length });
  return {
    ...contar(corregidas),
    temas: Object.entries(banco.temas)
      .map(([id, { titulo }]) => ({ titulo, ...contar(corregidas.filter((c) => c.pregunta.tema === id)) }))
      .filter((tema) => tema.total > 0),
    falladas: corregidas.filter((c) => !c.acierto).map(({ pregunta, respuesta }) => ({ pregunta, respuesta })),
    intentos: corregidas.map(({ pregunta, acierto }) => ({ id: `${simulacro.id}-${pregunta.id}`, actividad: pregunta.id, fecha, acierto })),
  };
}

/** Uno a medias de otro banco, dañado o con preguntas que ya no existen no se puede seguir. */
export function leerSimulacro(guardado: string | null, banco: Examen): Simulacro | undefined {
  const leido = Simulacro.safeParse(leerJsonDudoso(String(guardado))).data;
  const ids = new Set(banco.preguntas.map((p) => p.id));
  return leido?.banco === banco.id && leido.preguntas.every((p) => ids.has(p.id)) ? leido : undefined;
}
