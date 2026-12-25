El modelo no conoce las normas de devolución de tu empresa. **RAG** (*generación con recuperación*) es buscarlas primero y dárselas junto a la pregunta.

```text
pregunta → buscar trozos que hablen de eso → modelo (pregunta + trozos) → respuesta con su fuente
```

## Si cabe, no lo compliques

Veinte páginas de normas caben enteras en el contexto, y con caché salen baratas. RAG hace falta con mucho texto o cuando cambia a menudo.

## Preparar

1. **Trocear** los documentos por apartados, con su título. Un trozo cortado a mitad de frase no se entiende solo.
2. Convertir cada trozo en un **embedding**: una lista de números que representa su significado. Textos parecidos dan listas parecidas.
3. Guardarlos con su **fuente** y con **quién puede verlos**. PostgreSQL lo hace con la extensión `pgvector`.

## Buscar

```ts
function parecido(a: number[], b: number[]): number {
  const punto = (x: number[], y: number[]) => x.reduce((suma, v, i) => suma + v * (y[i] ?? 0), 0);
  return punto(a, b) / Math.sqrt(punto(a, a) * punto(b, b));
}

function buscar(pregunta: number[], trozos: Trozo[], cuantos: number): Trozo[] {
  return trozos
    .filter((t) => t.publico)
    .toSorted((a, b) => parecido(pregunta, b.vector) - parecido(pregunta, a.vector))
    .slice(0, cuantos);
}
```

El permiso se filtra **antes** de buscar. En la prueba, el trozo que más se parecía era un documento interno, y no salió. Pedirle al modelo que «no cuente lo interno» no protege nada: si llega al contexto, puede acabar en la respuesta.

Lo ejecutamos con vectores escritos a mano. Los reales los da un modelo de embeddings, que es distinto del que responde.

La búsqueda por significado falla con códigos como `TK-4821`. Por eso se combina con la de palabras exactas.

## Responder

Pide que use solo los trozos, que cite la fuente y que diga «no lo encuentro» si no está.

## Cuando responde mal

Mira primero **qué trozos llegaron**. Si el bueno no estaba, el fallo es de la búsqueda y ningún cambio en las instrucciones lo arregla.

**Qué cedes:** RAG reduce las invenciones, no las elimina. Y añade un índice que hay que rehacer cuando cambian los documentos.

**En la entrevista:** «Tu RAG da respuestas malas. ¿Por dónde empiezas?» «Separo búsqueda y respuesta. Compruebo si el trozo correcto se recuperó».
