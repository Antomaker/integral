El pedido 1 dice `cliente_id = 1`. Para enseñar «Ana» hay que ir a buscarla a la otra tabla. Eso hace `join`:

```sql
select pedidos.id, clientes.nombre
from pedidos
join clientes on clientes.id = pedidos.cliente_id;
```

| id | nombre |
|---|---|
| 1 | Ana |
| 2 | Ana |

Se lee así: «toma cada pedido, busca el cliente cuyo `id` coincide y ponlos en la misma fila». Detrás de `on` va **la condición que los empareja**: casi siempre, la clave foránea con la clave a la que apunta.

{{paso 2}}

## Nombres cortos

Con varias tablas se repite mucho texto. Un **alias** es un apodo que vale solo en esa consulta:

```sql
select p.id as pedido, c.nombre as cliente
from pedidos p
join clientes c on c.id = p.cliente_id;
```

`p` y `c` son las tablas. `as` pone nombre a la columna del resultado.

Como las dos tablas tienen un `id`, escribir `id` a secas da error: la base no sabe cuál quieres. Ponle siempre el alias delante.

## Se pueden encadenar

```sql
select p.id as pedido, c.nombre as cliente, l.producto_id, l.cantidad
from pedidos p
join clientes c on c.id = p.cliente_id
join lineas l on l.pedido_id = p.id;
```

| pedido | cliente | producto_id | cantidad |
|---|---|---|---|
| 1 | Ana | 1 | 2 |
| 1 | Ana | 2 | 1 |
| 2 | Ana | 1 | 1 |

Hay dos pedidos y salen **tres filas**: una por cada pareja que coincide. El pedido 1 tiene dos líneas, así que aparece dos veces. No está duplicado en la tabla: es el resultado el que repite.

El orden de las filas no está garantizado. Si te importa, pídelo con `order by`.

## Lo que cedes

Leer un pedido ya no es leer una fila. Con tablas enormes y sin índices, un `join` puede ser lento; los índices llegan en el capítulo 3.
