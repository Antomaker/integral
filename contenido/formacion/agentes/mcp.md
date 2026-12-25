Has escrito una herramienta para tu programa. Ahora la quieres también en Claude Code, en el editor y en el chat de la empresa. **MCP** (*Model Context Protocol*) es un estándar abierto para no escribirla tres veces.

- **Servidor MCP:** ofrece herramientas. Lo escribes tú, o el dueño del servicio.
- **Cliente MCP:** la aplicación con el modelo, que las descubre y las usa.

Un servidor puede ofrecer tres cosas: **herramientas** (hacer algo), **recursos** (datos para leer) y **prompts** (plantillas).

```bash
npm install @modelcontextprotocol/server zod
```

```ts
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';

const EXISTENCIAS = new Map([['teclado', 12], ['monitor', 0]]);

function crear() {
  const servidor = new McpServer({ name: 'tienda', version: '1.0.0' });
  servidor.registerTool(
    'existencias',
    {
      description: 'Unidades disponibles de un producto de la tienda.',
      inputSchema: z.object({ producto: z.string().describe('Nombre en minúsculas, por ejemplo teclado') }),
    },
    async ({ producto }) => {
      const unidades = EXISTENCIAS.get(producto);
      if (unidades === undefined) return { content: [{ type: 'text', text: `No vendemos ${producto}` }], isError: true };
      return { content: [{ type: 'text', text: `${unidades} unidades` }] };
    },
  );
  return servidor;
}

serveStdio(crear);
```

Lo conectamos a un cliente de verdad: descubre la herramienta, contesta «12 unidades» y rechaza sola una entrada con el tipo equivocado.

Los tutoriales con `@modelcontextprotocol/sdk` son de la versión anterior.

## Cómo se conectan

- **stdio:** el cliente arranca tu programa y hablan por la entrada y la salida. Para uso en tu equipo. **No uses `console.log`**: escribe en ese mismo canal y rompe los mensajes. Usa `console.error`.
- **HTTP:** el servidor está en la red y lo usan muchos. Necesita autenticación, como cualquier API.

En Claude Code: `claude mcp add tienda -- node servidor.ts`, y `/mcp` para ver si conectó.

## Antes de instalar uno ajeno

Es un programa con acceso a lo que le des. Mira quién lo publica, dale una clave con los permisos justos y empieza por solo lectura.

**Qué cedes:** otra pieza que arrancar, y descripciones que ocupan contexto. Si solo lo usa tu programa, una herramienta normal es más simple. Si ya existe un programa de terminal como `gh`, el agente puede usarlo sin MCP.

**En la entrevista:** «¿Qué aporta MCP?» «Escribo la integración una vez y la usa cualquier aplicación compatible».
