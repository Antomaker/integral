Usar un modelo desde tu programa es una petición HTTP. Con el SDK oficial de Anthropic:

```bash
npm install @anthropic-ai/sdk
```

```ts
import Anthropic from '@anthropic-ai/sdk';

const cliente = new Anthropic(); // toma la clave de ANTHROPIC_API_KEY

const respuesta = await cliente.messages.create({
  model: 'claude-opus-5-6',
  max_tokens: 16000,
  system: 'Atiendes a clientes de una tienda. Responde en dos frases como mucho.',
  messages: [{ role: 'user', content: '¿Hacéis envíos a Canarias?' }],
});

for (const bloque of respuesta.content) {
  if (bloque.type === 'text') console.log(bloque.text);
}
```

| Campo | Qué es |
|---|---|
| `system` | Tus instrucciones, para toda la conversación |
| `messages` | Los turnos, con `user` y `assistant` |
| `max_tokens` | El tope de lo que puede generar |
| `content` | Una **lista** de bloques: texto, uso de herramientas… |
| `stop_reason` | Por qué paró |

## Mira siempre por qué paró

`end_turn` es que terminó. `max_tokens`, que se cortó a medias. `tool_use`, que quiere una herramienta. `refusal`, que no va a responder. Todas llegan con un 200: si solo lees el texto, una respuesta cortada parece buena.

## Seguir la conversación

Para que «¿y cuánto cuesta?» tenga sentido, añade la respuesta anterior a `messages` y envía la lista entera.

## La clave

Nunca en el navegador: cualquiera la vería en la pestaña Red y gastaría tu dinero. React llama a **tu** servidor, y tu servidor llama al modelo. Va en una variable de entorno y fuera de Git. Pon además un límite de gasto en la consola del proveedor.

**Qué cedes:** dependes de un servicio externo: tarda segundos, cuesta por uso y a veces falla. El SDK reintenta los fallos pasajeros; tú decides qué ve el usuario mientras.

**En la entrevista:** «¿Dónde pones la clave de la API?» «En el servidor, en una variable de entorno. El navegador nunca la ve».

*Aquí no hay clave: el código se ejecutó contra un servidor que imita las respuestas. Las de un modelo real cambian cada vez.*
