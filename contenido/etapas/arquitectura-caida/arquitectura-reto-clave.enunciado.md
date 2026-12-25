La réplica acaba de tomar el mando. Durante la caída, las aplicaciones reintentaron sin parar, y la tabla `intentos` guarda **todas** las peticiones que llegaron, también las repetidas.

- Haz que `pedidos` no pueda guardar dos veces la misma `clave`, y que ningún pedido se quede sin ella.
- Copia a `pedidos` lo que hay en `intentos`: **cada compra, una sola vez**.
- Si alguien vuelve a ejecutar tu copia, no cambia nada.

Cuidado: Ana ha hecho dos compras iguales a propósito. Son dos pedidos.

No cambies `intentos` ni sus datos. El taller añadirá después más reintentos para comprobar la tabla.
