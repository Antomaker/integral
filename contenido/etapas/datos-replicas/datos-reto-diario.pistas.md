**Son dos problemas distintos.** Uno está dentro de `cambios`: el mismo producto sale varias veces. El otro, entre `cambios` y `copia`: el producto puede estar ya, más viejo o más nuevo.

Resuélvelos por separado.
---
**De cada producto, la fila con la versión más alta.** Es `distinct on (id)`, y quién gana lo decide el `order by`.
---
**`do nothing` deja fuera lo nuevo.** Hace falta `do update set …`, y al final una condición.

`excluded` es la fila que llega. `copia` es la que ya está.
---
**Casi el código.**

- `select distinct on (id) id, nombre, …`
- `order by id, version desc`
- `on conflict (id) do update set nombre = excluded.nombre, …` con las tres columnas
- `where excluded.version > copia.version`
