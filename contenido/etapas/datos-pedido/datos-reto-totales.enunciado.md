La vista `totales` debería tener **una fila por pedido**, y no la tiene: repite los pedidos con varias líneas y esconde los vacíos. Arréglala.

| Columna | Qué lleva |
|---|---|
| `pedido` | el `id` del pedido |
| `cliente` | el nombre del cliente |
| `unidades` | cuántas unidades lleva en total |
| `total` | lo que cuesta, **al precio que se pagó** |

Un pedido sin líneas también sale, con 0 unidades y total 0.

Las tablas ya están bien: cambia solo la vista. El taller guardará cuatro pedidos y leerá `totales`.
