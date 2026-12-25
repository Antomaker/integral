**Las columnas ya están, con sus tipos.** Solo faltan reglas en `nombre` y en `precio`. `id` no hay que tocarlo.

Vuelve a la tabla del enunciado y marca qué palabras de cada regla todavía no están en tu SQL.
---
**«Obligatorio» es `not null`**, y va detrás del tipo, antes de la coma. Lo necesitan las dos columnas.

Con eso ya no entran los productos a los que les falta el nombre o el precio. Pruébalo.
---
**«No vacío» y «nunca negativo» son `check (…)`**, con lo que sí vale dentro:

- el nombre, sin los espacios de los lados, es distinto de `''`;
- el precio es mayor **o igual** que cero: la muestra gratis tiene que entrar.
---
**Casi el código.** Las dos columnas terminan igual: `tipo not null check (condición)`.

- Para el nombre: `trim(nombre) <> ''`
- Para el precio: `precio >= 0`
