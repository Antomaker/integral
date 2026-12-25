**Cuenta filas.** Si hay cuatro pedidos, tienen que salir cuatro filas. Ahora salen de más por un motivo y de menos por otro. Son dos arreglos distintos.

El precio que se pagó está en una tabla concreta. ¿Cuál de las dos que tienen `precio`?
---
**El pedido vacío desaparece** en uno de los dos `join`. Todo pedido tiene cliente, pero no todo pedido tiene líneas.

**El pedido repetido** se arregla juntando sus filas: `group by`.
---
**Al agrupar**, cada columna del `select` va en el `group by` o dentro de una función. `pedido` y `cliente` van en el `group by`; `unidades` y `total`, dentro de `sum`.

Y recuerda qué da la suma de un montón vacío.
---
**Casi el código.** Las dos últimas columnas quedan así:

- `coalesce(sum(…), 0) as unidades`
- `coalesce(sum(… * …), 0) as total`

Uno de los `join` pasa a ser `left join`, y la última línea es `group by p.id, c.nombre;`.
