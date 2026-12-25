Después del `join`, un pedido ocupa varias filas. Para dar **un total por pedido** hay que juntarlas en una:

```sql
select pedido_id, sum(cantidad) as unidades
from lineas
group by pedido_id;
```

| pedido_id | unidades |
|---|---|
| 1 | 3 |
| 2 | 1 |

`group by` hace montones: uno por cada `pedido_id` distinto. `sum` suma cada montón y sale **una fila por montón**.

| Función | Qué da |
|---|---|
| `sum(x)` | la suma |
| `count(*)` | cuántas filas |
| `count(x)` | cuántas filas tienen `x`; los `null` no cuentan |

Dentro de `sum` cabe una cuenta, que se hace fila a fila antes de sumar: `sum(gramos * kcal)`.

## La regla que más errores da

Todo lo que pongas en `select` tiene que estar **en el `group by` o dentro de una función**.

```sql
select p.cliente_id, c.nombre, count(*) as pedidos
from pedidos p
join clientes c on c.id = p.cliente_id
group by p.cliente_id, c.nombre;
```

Si quitas `c.nombre` del `group by`, la base se niega: para ella, en un montón podría haber varios nombres y no sabe cuál enseñar.

Agrupa por el `id`, no solo por el nombre. Dos clientes que se llamen Ana acabarían en el mismo montón.

## El montón vacío

Con `left join`, quien no tiene pareja llega con `null`. Y sumar solo `null` no da 0: da `null`.

`coalesce(a, b)` devuelve `a`, o `b` si `a` es `null`. Es el `getOrDefault` de SQL:

```sql
select p.id, coalesce(sum(l.cantidad), 0) as unidades
from pedidos p
left join lineas l on l.pedido_id = p.id
group by p.id;
```

## Guardar la pregunta

Una **vista** es una consulta con nombre. No guarda datos: vuelve a preguntar cada vez que la lees.

```sql
create view unidades_por_pedido as
select pedido_id, sum(cantidad) as unidades
from lineas
group by pedido_id;

select * from unidades_por_pedido;
```

## Lo que cedes

El total se calcula en cada lectura. Guardarlo en una columna sería más rápido de leer, pero entonces habría dos verdades: la columna y las líneas. Si una cambia sin la otra, no cuadran.
