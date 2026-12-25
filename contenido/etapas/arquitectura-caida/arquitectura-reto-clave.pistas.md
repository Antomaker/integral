**Dos partes, y la primera es la tabla.** Sin una regla sobre `clave`, la base no tiene forma de saber que algo se repite.

Mira los datos de `intentos` antes de escribir la copia: ¿qué columna distingue un reintento de una segunda compra?
---
**La regla de `clave`** son dos palabras distintas: una impide repetir, la otra impide que falte. Con una sola se cuela un caso.
---
**La copia** es un `insert` sin `values`: en su lugar lleva un `select` sobre `intentos`. Las columnas van en el mismo orden en los dos sitios.
---
**Casi el código.**

- En la tabla: `clave uuid not null …`
- `insert into pedidos (clave, cliente_id, total) select … from intentos`
- y al final, antes del punto y coma, qué hacer `on conflict (…)`.
