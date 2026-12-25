Este programa lee los títulos de las ofertas de programación de Get on Board. Guárdalo como `pedir.mjs` y ejecútalo con `node pedir.mjs`; no hay que instalar nada más que Node.

```js
const API = 'https://www.getonbrd.com/api/v0';

async function pedir(ruta) {
  const respuesta = await fetch(`${API}/${ruta}`);
  if (!respuesta.ok) throw new Error(`${ruta}: ${respuesta.status}`);
  return respuesta.json();
}

const pausa = (ms) => new Promise((seguir) => setTimeout(seguir, ms));

const titulos = [];
for (let pagina = 1, total = 1; pagina <= total; pagina += 1) {
  const { data, meta } = await pedir(`categories/programming/jobs?per_page=120&page=${pagina}`);
  total = meta.total_pages;
  titulos.push(...data.map((oferta) => oferta.attributes.title));
  await pausa(1000);
}
console.log(titulos.length);
```

El 23 de diciembre de 2026 imprimió `280`.

## Qué hace cada parte

- **`fetch` no falla con un 404.** Si la dirección no existe, la respuesta llega igual, con `ok` en `false` y `status` en 404. Por eso se mira `respuesta.ok`.
- **La paginación.** El servidor reparte los resultados en páginas. La primera respuesta dice cuántas hay en `meta.total_pages`, y el bucle sigue hasta la última.
- **La pausa.** Una petición por segundo, una detrás de otra. El servidor es de otro, y pedir todo a la vez puede dejarlo lento o hacer que te bloquee.

## Si responde con un error

| Estado | Qué hacer |
|---|---|
| 404 | Revisar la dirección. Repetir no sirve |
| 429 | Vas demasiado deprisa: esperar lo que diga la cabecera `Retry-After` |
| 500 o 503 | Falla el servidor: reintentar unas pocas veces, esperando más en cada una |

**Qué cedes:** ir despacio tarda más. Tres páginas con pausa son tres segundos largos; a cambio, no molestas y puedes repetirlo mañana.

**En la entrevista:** «¿Qué haces con un 429?» «Paro, espero lo que indique `Retry-After` y bajo el ritmo. No reparto las peticiones entre varias IP para esquivar el límite».
