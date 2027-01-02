Una consulta puede usar el resultado de otra. Hay tres formas, y cada una responde a una pregunta.

## ¿Existe? EXISTS

Clientes con algún pedido pagado:

```sql
select nombre from clientes c
where exists (
    select 1 from pedidos p
    where p.cliente_id = c.id and p.estado = 'pagado'
);
```

Cada cliente sale **una vez**, aunque tenga veinte. Con un `join` saldría veinte veces.

## ¿No existe? La trampa de NOT IN

```sql
select nombre from clientes
where id not in (select cliente_id from pedidos);
```

Si un solo pedido tiene `cliente_id` en `NULL`, esto devuelve **cero filas**. «¿Es distinto de algo que no se sabe?» no es verdadero para nadie. `not exists` no tiene ese problema:

```sql
select nombre from clientes c
where not exists (select 1 from pedidos p where p.cliente_id = c.id);
```

Para buscar lo que falta, usa siempre `not exists`.

## Paso a paso: WITH

`with` pone nombre a un resultado, y la consulta se lee de arriba abajo:

```sql
with gasto as (
    select cliente_id, sum(total) as total
    from pedidos
    where estado = 'pagado'
    group by cliente_id
)
select c.nombre, g.total
from gasto g
join clientes c on c.id = g.cliente_id
where g.total > (select avg(total) from gasto);
```

Son los clientes que gastan más que la media. El último paréntesis es una subconsulta que da **un solo valor**. Si diera dos filas, fallaría con `more than one row returned by a subquery`.

## WITH que se llama a sí mismo

`with recursive` recorre jerarquías: el jefe del jefe, la categoría de la categoría. Parte de unas filas y repite hasta que no salen nuevas:

```sql
with recursive cuenta as (
    select 1 as n
    union all
    select n + 1 from cuenta where n < 4
)
select n from cuenta;
```

Sin el `where n < 4` no terminaría.

**Qué cedes:** un `with` se usa para leer mejor, no para ir más rápido. Seis encadenados pueden costar más de entender que dos consultas.
