Las cuatro tablas de la tienda ya existen, pero `pedidos` y `lineas` aceptan cualquier cosa: pedidos de nadie, productos que no existen, cantidades a cero. Añade las reglas.

| Columna | Regla |
|---|---|
| `pedidos.cliente_id` | siempre hay un cliente, y existe |
| `lineas.pedido_id` | el pedido existe; **si se borra, sus líneas se van con él** |
| `lineas.producto_id` | el producto existe; **no se puede borrar un producto vendido** |
| `lineas.cantidad` | obligatoria, 1 como mínimo |
| `lineas.precio` | obligatorio, nunca negativo |

Además, un producto no puede aparecer dos veces **en el mismo pedido**.

`clientes` y `productos` están bien: no las cambies. El taller guardará sus propios datos, así que no hace falta que insertes ninguno.
