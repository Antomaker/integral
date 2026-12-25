Cambias una frase de las instrucciones y la respuesta que mirabas mejora. ¿Y las otras cuarenta? Sin medir, no lo sabes.

Una prueba normal espera siempre lo mismo. Aquí la salida cambia, así que se repite cada caso y se cuenta **qué parte acierta**. Eso es una **evaluación** (*eval*).

```ts
type Caso = { entrada: string; vale: (salida: string) => boolean };

async function evaluar(casos: Caso[], agente: (entrada: string) => Promise<string>, veces = 5) {
  const filas = [];
  for (const { entrada, vale } of casos) {
    let aciertos = 0;
    for (let i = 0; i < veces; i++) if (vale(await agente(entrada))) aciertos++;
    filas.push({ entrada, acierto: aciertos / veces });
  }
  return filas;
}
```

Con un agente de mentira que a veces se inventa la fecha, sale:

```text
¿Cuándo llega el 42?   1
¿Y el 99?              0.6
```

El segundo pedido no existe y dos de cada cinco veces contestó igualmente. Con una sola prueba podías no verlo.

## De dónde salen los casos

De preguntas reales y de **cada fallo que encuentres**. Incluye los difíciles: el dato que no existe, la pregunta ambigua, el intento de inyección. Veinte buenos casos ya sirven para empezar.

## Cómo se corrige

1. **Con código**, siempre que se pueda: contiene la fecha, llamó a la herramienta correcta, cumple el esquema.
2. **Con otro modelo** que puntúe según unos criterios escritos, para lo que no se puede comparar. Compara antes sus notas con las tuyas en unas cuantas.
3. **Una persona**, para una muestra.

Guarda algunos casos que no mires mientras ajustas. Si solo mejoran los que ves, te estás aprendiendo el examen.

## Ya publicado

Registra de cada petición las herramientas, los tokens, el tiempo y el motivo de parada. Enseña un botón para decir que la respuesta no sirvió. Cuidado con guardar datos personales.

Repite la evaluación al cambiar las instrucciones, las herramientas o el modelo.

**Qué cedes:** cada pasada cuesta dinero y tiempo: 40 casos por 5 veces son 200 respuestas. Pasa unos pocos en cada cambio y todos antes de publicar.

**En la entrevista:** «¿Cómo sabes que tu agente funciona?» «Tengo casos reales, los repito y comparo el porcentaje antes y después de cada cambio». Muy pocos candidatos lo dicen.
