Un correo dice: «El pedido 42 llegó con la caja aplastada, vaya desastre». Tu base de datos quiere campos. Pedir «responde en JSON» funciona casi siempre, y ese *casi* rompe tu programa un martes.

Con **salida estructurada** le das el esquema y la API hace que la respuesta lo siga. En el caso raro de no conseguirlo, lo dice en `stop_reason`:

```ts
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';

const Queja = z.object({
  pedido: z.int().nullable(),
  motivo: z.enum(['retraso', 'roto', 'equivocado', 'otro']),
  resumen: z.string(),
});

const respuesta = await cliente.messages.parse({
  model: 'claude-opus-5-6',
  max_tokens: 16000,
  messages: [{ role: 'user', content: `Clasifica esta queja. Si no dice el pedido, pon null.\n\n${correo}` }],
  output_config: { format: zodOutputFormat(Queja) },
});

if (respuesta.stop_reason !== 'end_turn' || !respuesta.parsed_output) {
  throw new Error(`Sin ficha: ${respuesta.stop_reason}`);
}
const ficha = respuesta.parsed_output;
// { pedido: 42, motivo: 'roto', resumen: '…' }
```

Si algo no cumple el esquema, `parse` lanza un error en vez de darte un dato malo. Lo probamos con un motivo que no estaba en la lista.

## Diseña el esquema para la duda

- **`nullable`** donde el dato pueda faltar. Si obligas a poner un pedido, se lo inventará.
- **Una lista cerrada** con `enum`, y siempre una salida: `otro`.
- **Nada que puedas calcular tú**, como un total. Las cuentas, en tu código.

## Forma correcta no es dato correcto

El esquema garantiza que `pedido` es un número o `null`. No garantiza que sea **el** número. Comprueba que ese pedido existe y es de quien escribe.

**Qué cedes:** un esquema muy rígido fuerza respuestas donde lo honesto era «no lo sé». Deja sitio para esa respuesta.

**En la entrevista:** «¿Cómo metes la respuesta de un modelo en tu base de datos?» «Con salida estructurada, y después las validaciones de negocio de siempre».
