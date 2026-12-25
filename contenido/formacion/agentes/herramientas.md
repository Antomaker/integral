El modelo no sabe el estado de tu pedido ni puede consultarlo. Le describes una **herramienta** y él pide usarla. **Quien la ejecuta es tu programa.**

```ts
const herramientas: Anthropic.Tool[] = [{
  name: 'consultar_pedido',
  description: 'Devuelve el estado de un pedido de la tienda. Úsala cuando pregunten por un pedido y den su número.',
  input_schema: {
    type: 'object',
    properties: { numero: { type: 'integer', description: 'Número del pedido, por ejemplo 42' } },
    required: ['numero'],
  },
}];
```

La `description` es lo que lee para decidir. Di qué hace y **cuándo** usarla. Si elige mal, casi siempre hay que mejorar esa frase.

## Una conversación con herramienta

1. Envías la pregunta y la lista de herramientas.
2. Contesta con `stop_reason: 'tool_use'` y un bloque: `consultar_pedido`, `{ numero: 42 }`.
3. Tu código lo ejecuta.
4. Envías el resultado en un `tool_result`, con el mismo `id`.
5. Ahora sí: «Tu pedido llega el jueves».

Un agente es repetir los pasos 2 a 4 hasta que no pida más:

```ts
const mensajes: Anthropic.MessageParam[] = [{ role: 'user', content: pregunta }];

for (let vuelta = 0; vuelta < 5; vuelta++) {
  const respuesta = await cliente.messages.create({
    model: 'claude-opus-5-6', max_tokens: 16000, tools: herramientas, messages: mensajes,
  });
  mensajes.push({ role: 'assistant', content: respuesta.content });
  if (respuesta.stop_reason === 'end_turn') return textoDe(respuesta);
  if (respuesta.stop_reason !== 'tool_use') throw new Error(`Paró por ${respuesta.stop_reason}`);

  const usos = respuesta.content.filter((b) => b.type === 'tool_use');
  mensajes.push({ role: 'user', content: usos.map(responder) });
}
throw new Error('Sin respuesta en 5 vueltas');
```

`textoDe` junta los bloques de texto. `responder` ejecuta una herramienta, y es la lección siguiente.

Puede pedir **varias a la vez**. Devuelve todos los resultados en un solo mensaje.

El SDK trae este bucle hecho, el *tool runner*. Escríbelo una vez a mano para entenderlo.

**Qué cedes:** cada herramienta ocupa contexto en todas las peticiones, y con muchas parecidas se confunde. Pocas y claras.

**En la entrevista:** «¿El modelo ejecuta la función?» «No. Devuelve el nombre y los datos; la ejecuta mi código, que decide si procede».
