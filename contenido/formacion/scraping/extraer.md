Si no hay API y las condiciones lo permiten, se lee el HTML. Aquí se practica con una página tuya: guárdala como `ofertas.html`.

```html
<ul>
  <li class="oferta"><h2>Backend Java</h2><p class="pide">Java, Spring Boot y SQL</p><a href="/o/1">Ver</a></li>
  <li class="oferta"><h2>Full Stack</h2><p class="pide">JavaScript, React y SQL</p><a href="/o/2">Ver</a></li>
  <li class="oferta"><h2>Data</h2><a href="/o/3">Ver</a></li>
</ul>
```

**Cheerio** lee HTML y deja buscar con selectores de CSS. Se instala con `npm install cheerio`. Este es `extraer.mjs`:

```js
import { readFile } from 'node:fs/promises';
import * as cheerio from 'cheerio';

const $ = cheerio.load(await readFile('ofertas.html', 'utf8'));
const ofertas = $('.oferta').toArray().map((nodo) => ({
  titulo: $(nodo).find('h2').text(),
  pide: $(nodo).find('.pide').text(),
  enlace: new URL($(nodo).find('a').attr('href'), 'https://ejemplo.com').href,
}));
console.log(ofertas);
```

La primera oferta sale así:

```text
{ titulo: 'Backend Java', pide: 'Java, Spring Boot y SQL', enlace: 'https://ejemplo.com/o/1' }
```

## Cómo se lee

- `$('.oferta')` busca todos los elementos con la clase `oferta`. `find` busca dentro de cada uno.
- `new URL('/o/1', 'https://ejemplo.com')` completa un enlace relativo.

## Lo que falla sin avisar

- **Falta un dato.** La tercera oferta no tiene `.pide`, y sale `pide: ''`. No hay error: hay un hueco que tienes que decidir cómo tratar.
- **Cambia el diseño.** Si mañana la clase se llama `anuncio`, `$('.oferta')` devuelve cero elementos y el programa termina tan tranquilo. Comprueba que haya resultados y falla si no los hay.
- **La página se dibuja con JavaScript.** El HTML llega casi vacío y Cheerio no ejecuta el código de la página. Suele haber una API detrás: mira la pestaña Red del navegador, y si las condiciones lo permiten, úsala.

**Qué cedes:** dependes de una página que otro cambia sin avisarte. Es la opción más frágil, y por eso va después de la API.

**En la entrevista:** «Tu scraper lleva una semana devolviendo cero filas y nadie se enteró. ¿Qué cambias?» «Cero resultados es un error, no un éxito: que falle y avise».
