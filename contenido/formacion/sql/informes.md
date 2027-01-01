«Cuánto vendimos cada mes, cuánto se canceló y qué meses no hubo nada.» Un informe casi siempre son estas tres piezas.

## Agrupar por mes

```sql
select date_trunc('month', fecha) as mes,
       count(*) as pedidos,
       sum(total) filter (where estado = 'pagado') as pagado,
       count(*) filter (where estado = 'cancelado') as cancelados
from pedidos
group by 1
order by 1;
```

`date_trunc` recorta la fecha al inicio del mes. `filter` hace que una sola suma mire solo algunas filas, y así sale todo en **una lectura**. `group by 1` es «la primera columna del `select`».

El mes depende de la **zona horaria** de la sesión. Un pedido de las 23:30 en Bogotá ya es del día siguiente en UTC. Dilo tú: `date_trunc('month', fecha, 'America/Bogota')`.

## Los meses vacíos

Un mes sin pedidos no tiene filas, así que no sale. Primero se crean los meses y luego se buscan sus pedidos:

```sql
select m::date as mes, count(p.id) as pedidos
from generate_series(timestamptz '2026-01-01', '2026-04-01', interval '1 month') as m
left join pedidos p on p.fecha >= m and p.fecha < m + interval '1 month'
group by m
order by m;
```

`count(p.id)`, y no `count(*)`, para que el mes vacío cuente 0.

## Poner nombre y evitar huecos

```sql
select id,
       case when total >= 50 then 'grande'
            when total >= 20 then 'mediano'
            else 'pequeño' end as tamano,
       coalesce(cliente_id::text, 'sin cliente') as cliente
from pedidos;
```

- `case` se queda con la **primera** condición que se cumple. El orden importa.
- `coalesce` devuelve el primer valor que no es `NULL`.
- `nullif(a, 0)` convierte el cero en `NULL`: `total / nullif(a, 0)` da `NULL` en vez de un error.

Dos sorpresas: `avg` **ignora** los `NULL`, no los cuenta como cero; y `sum` de ninguna fila da `NULL`, no `0`.

**Qué cedes:** un informe lee mucho. Si se consulta a menudo, guarda el resultado, como verás en la lección siguiente.
