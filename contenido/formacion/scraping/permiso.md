**Scraping** es leer con un programa datos que una web publica para personas. Antes de escribir una línea, comprueba si puedes hacerlo.

## Tres preguntas, en este orden

1. **¿Hay una API?** Es una puerta hecha para programas: devuelve datos limpios y cambia menos que la página.
2. **¿Qué dicen las condiciones de uso?** Algunas webs prohíben cualquier lectura automática.
3. **¿Qué dice `robots.txt`?** Es un archivo en la raíz del sitio que indica a los programas dónde no entrar:

```text
User-agent: *
Disallow: /api/
Crawl-delay: 10
```

Aquí se pide a todos que no entren en `/api/`. `robots.txt` no bloquea nada: es una petición, y las condiciones de uso cuentan aunque él calle.

## Dos casos reales

- **LinkedIn** prohíbe en sus condiciones leer su web con programas. Se busca y se aplica a mano.
- **Get on Board**, un portal de empleo de América Latina, ofrece una API pública sin clave. Pide que cites la fuente, que respetes sus límites y que no cobres a quien busca trabajo. De ahí salen los datos de [Prepárate para un puesto](#/empleo).

## Datos de personas

Que un nombre o un correo se vean en una página no te da derecho a guardarlos. Guarda solo lo que responde a tu pregunta. Para saber qué tecnologías se piden basta con contar: no hacen falta ni los textos ni los nombres.

**Qué cedes:** con la API ves solo lo que el sitio decide dar. A cambio, tu programa no se rompe con cada cambio de diseño y nadie te bloquea.

**En la entrevista:** «¿Cómo sacarías datos de una web?» «Primero busco una API y leo las condiciones. Si se permite, leo el HTML despacio, me identifico y guardo lo mínimo».
