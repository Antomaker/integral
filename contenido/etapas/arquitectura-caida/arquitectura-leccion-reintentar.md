Vuelve al momento de la caída, ahora desde tu código. La aplicación manda el pedido de Ana y… silencio. Se agota el tiempo de espera.

¿Se guardó? **No hay forma de saberlo.** Los dos casos se ven igual desde fuera:

- La petición se perdió por el camino. No se guardó.
- Se guardó, y lo que se perdió fue la respuesta.

Si no reintentas, quizá pierdes la venta. Si reintentas, quizá cobras dos veces.

## Una clave por intención

La solución es que la petición diga **quién es**. Antes de enviarla, la aplicación inventa un identificador único, un `uuid`, y lo manda también en cada reintento:

```http
POST /pedidos
Idempotency-Key: 7b1e0c52-0c0e-4a57-9d0e-5f3a1c7a9b10
```

La clave identifica **la compra**, no su contenido. Si Ana compra dos veces lo mismo, son dos claves y dos pedidos. Si reintenta la misma compra, es la misma clave y un solo pedido.

Una operación que puedes repetir sin que cambie el resultado se llama **idempotente**.

## Quién lo garantiza

La base, con lo que ya conoces: `unique`.

```sql
clave uuid not null unique
```

Y al guardar, se dice qué hacer si ya estaba:

```sql
insert into pedidos (clave, cliente_id, total)
values ('7b1e0c52-0c0e-4a57-9d0e-5f3a1c7a9b10', 1, 52)
on conflict (clave) do nothing;
```

**`on conflict (clave) do nothing`**: si ya hay una fila con esa clave, no hagas nada y no des error. La primera vez responde `INSERT 0 1`. La segunda, `INSERT 0 0`.

{{paso 5}}

¿Por qué no mirar antes con un `select`? Por lo mismo que con la última taza: entre mirar y escribir cabe otro. Aquí mira y escribe la misma orden.

## Cómo se reintenta

- **Con límite de tiempo**: sin él, una base que no contesta deja tu aplicación colgada.
- **Esperando cada vez más**: 1 segundo, 2, 4… Si todos reintentan a la vez y sin pausa, la base que intentaba levantarse vuelve a caer.
- **Con un máximo**: al tercer o cuarto intento, se dice la verdad al cliente.

## Lo que cedes

Una columna más y un índice más en cada pedido, y clientes que tienen que generar y recordar la clave. Y la clave no arregla lo perdido: si la primaria confirmó y cayó sin copiar, solo un reintento lo recupera.
