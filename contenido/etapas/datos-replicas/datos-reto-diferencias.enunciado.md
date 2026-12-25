Tras una noche con la red cortada, nadie se fía de la copia. Crea la vista `diferencias`: **una fila por cada producto en el que las dos tablas no digan lo mismo**.

| Columna | Qué lleva |
|---|---|
| `id` | el del producto |
| `problema` | `'falta'` si no está en la copia, `'sobra'` si solo está en la copia, `'distinto'` si está en las dos con otro precio o con otra fecha de retirada |

`retirado` puede ser `null`: quiere decir que sigue a la venta. Un producto con `null` en las dos tablas es **igual**; con `null` en una y fecha en la otra, distinto.

Si todo coincide, la vista no devuelve nada. El taller guardará sus propios productos en `original` y en `copia`.
