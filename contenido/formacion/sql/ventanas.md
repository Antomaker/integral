`group by` junta filas y pierdes el detalle. Una **función de ventana** calcula sobre un grupo y **deja todas las filas**:

```sql
select id, cliente_id, total,
       sum(total) over (partition by cliente_id) as del_cliente
from pedidos;
```

Lo que hace especial a la función es `over`. `partition by` dice qué filas van juntas.

## El último pedido de cada cliente

Es la pregunta de entrevista más repetida. Se numeran los pedidos de cada cliente, del más nuevo al más viejo, y se queda el 1:

```sql
with numerados as (
    select id, cliente_id, total, fecha,
           row_number() over (partition by cliente_id order by fecha desc, id desc) as puesto
    from pedidos
)
select id, cliente_id, total
from numerados
where puesto = 1;
```

Hace falta el `with`: una ventana dentro del `where` da error, porque se calcula después de filtrar.

## Tres maneras de numerar

Con totales de 50, 50, 30:

| Función | Da | Cuándo |
|---|---|---|
| `row_number` | 1, 2, 3 | quieres exactamente una fila |
| `rank` | 1, 1, 3 | una carrera: tras el empate se salta un puesto |
| `dense_rank` | 1, 1, 2 | «el segundo precio más alto» |

## Mirar a la fila de al lado

```sql
select id, fecha, total,
       total - lag(total) over (order by fecha) as cambio,
       sum(total) over (order by fecha, id) as acumulado
from pedidos;
```

`lag` trae el valor de la fila anterior y `lead`, el de la siguiente. En la primera no hay anterior: sale `NULL`.

**La trampa:** al acumular con `order by`, las filas **empatadas** se suman juntas y enseñan el mismo total. Por eso el orden termina en `id`, que no se repite.

**Qué cedes:** la base tiene que ordenar cada grupo. Filtra antes todo lo que puedas, dentro del `with`.
