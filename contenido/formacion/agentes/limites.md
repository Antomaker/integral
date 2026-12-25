Lo que llega en una petición de herramienta lo ha escrito un modelo. Trátalo como lo que envía un usuario: **se valida**.

```ts
const Entrada = z.object({ numero: z.int() });

function ejecutar(nombre: string, entrada: unknown): string {
  if (nombre !== 'consultar_pedido') throw new Error(`No existe la herramienta ${nombre}`);
  const { numero } = Entrada.parse(entrada);
  const pedido = PEDIDOS.get(numero);
  if (!pedido) throw new Error(`No hay ningún pedido ${numero}`);
  return JSON.stringify(pedido);
}

function responder(uso: Anthropic.ToolUseBlock): Anthropic.ToolResultBlockParam {
  try {
    return { type: 'tool_result', tool_use_id: uso.id, content: ejecutar(uso.name, uso.input) };
  } catch (error) {
    return { type: 'tool_result', tool_use_id: uso.id, content: String(error), is_error: true };
  }
}
```

El error **vuelve al modelo** con `is_error`. Así puede corregir el número o decirle al cliente que ese pedido no existe. Si dejas que la excepción suba, se acaba la conversación. Que el mensaje no lleve datos internos: puede acabar en la respuesta.

## Cuatro topes

| Tope | Sin él |
|---|---|
| Vueltas: 5, 10… | Un agente atascado repite y gasta sin fin |
| Tiempo por herramienta | Una consulta lenta lo deja colgado |
| Gasto por usuario y día | Una sola persona se lleva el presupuesto |
| Tamaño del resultado | Una tabla entera llena el contexto |

## Lo que no se deshace, se confirma

Consultar un pedido puede ir solo. Cancelarlo, cobrar o enviar un correo, no: el agente **propone**, tu pantalla enseña qué va a pasar y la persona pulsa. Esa confirmación la pide tu código. «Pregunta antes de cancelar» en las instrucciones es solo una sugerencia.

Y como puede repetir una llamada, hacerla dos veces debe dejar el mismo resultado que una.

## ¿Hace falta un agente?

Si sabes los pasos de antemano, escríbelos en código y llama al modelo solo donde haya que entender texto. Es más barato, más rápido y más fácil de probar. El agente compensa cuando el camino depende de lo que vaya encontrando.

**Qué cedes:** cada confirmación frena. Ponlas donde equivocarse cuesta, o la gente aprenderá a pulsar «Sí» sin leer.

**En la entrevista:** «¿Cómo evitas que un agente haga un desastre?» «Valido sus entradas, limito vueltas y gasto, le doy los permisos justos y confirmo lo irreversible desde el código».
