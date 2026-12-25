Luis está registrado, pero aún no ha comprado. Pides «todos los clientes con sus pedidos»:

```sql
select c.nombre, p.id as pedido
from clientes c
join pedidos p on p.cliente_id = c.id;
```

| nombre | pedido |
|---|---|
| Ana | 1 |
| Ana | 2 |

**Luis no sale.** `join` solo deja las filas que encuentran pareja, y no avisa de las que ha quitado. La consulta no falla: simplemente, te falta un cliente.

## `left join`: la tabla de la izquierda sale entera

```sql
select c.nombre, p.id as pedido
from clientes c
left join pedidos p on p.cliente_id = c.id;
```

| nombre | pedido |
|---|---|
| Ana | 1 |
| Ana | 2 |
| Luis | `null` |

«Izquierda» es la tabla escrita antes: la de `from`. Todas sus filas aparecen al menos una vez. Si no hay pareja, lo que vendría de la otra tabla sale como `null`.

{{paso 3}}

## Cuál usar

Hazte una pregunta: **si no hay pareja, ¿la fila me interesa?**

- «Los pedidos con el nombre de su cliente»: `join`. Todo pedido tiene cliente, por `not null` y `references`.
- «Todos los clientes, hayan comprado o no»: `left join`.

El `null` también sirve para buscar justo lo que falta:

```sql
select c.nombre
from clientes c
left join pedidos p on p.cliente_id = c.id
where p.id is null;                 -- clientes sin pedidos
```

Se escribe `is null`, nunca `= null`: comparar con algo desconocido no da verdadero.

## Lo que cedes

Con `left join` aparecen `null` en el resultado, y quien lo lea tiene que contar con ellos. Con `join` puedes perder filas sin enterarte.
