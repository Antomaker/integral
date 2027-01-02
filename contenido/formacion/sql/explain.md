`explain` enseña el **plan**: cómo piensa la base resolver tu consulta. `explain analyze` la ejecuta y añade lo que pasó de verdad.

```sql
explain (analyze, buffers)
select * from pedidos where cliente_id = 42;
```

```
Seq Scan on pedidos  (cost=0.00..27924.00 rows=50 width=90) (actual time=0.544..49.726 rows=43 loops=1)
  Filter: (cliente_id = 42)
  Rows Removed by Filter: 999957
  Buffers: shared hit=2176 read=13248
```

Es una tabla de un millón de filas sin índice. Léelo así:

1. **`Rows Removed by Filter: 999957`**: leyó un millón para quedarse con 43. Esa es la señal de que falta un índice.
2. **`rows=50` y `rows=43`**: lo que esperaba y lo que salió. Se parecen: la base conoce bien los datos.
3. **`Buffers`**: bloques de 8 kB leídos; `hit` ya estaban en memoria. Varía menos que el tiempo entre una prueba y otra.

`cost` no son milisegundos. Es una cuenta interna para comparar planes.

## Con el índice

```
Index Scan using pedidos_cliente_fecha on pedidos  (… rows=10 loops=1)
  Index Cond: (cliente_id = 42)
  Buffers: shared hit=8 read=5
```

De 15.424 bloques a 13. `Index Cond` significa que el índice da solo las filas buenas; `Filter`, que se leen y luego se tiran.

Un plan con varias líneas se lee **de dentro afuera**: las más metidas van primero.

## Cómo junta dos tablas

| En el plan | Qué hace | Va bien con |
|---|---|---|
| `Nested Loop` | por cada fila, busca su pareja | pocas filas y un índice |
| `Hash Join` | mete una tabla en memoria y compara la otra | muchas filas |

## Cuando la estimación falla

Si esperaba 10 y salieron 1.000, puede elegir mal. Pasa tras una carga grande, y se arregla con `analyze pedidos;`, que vuelve a contar. También con columnas que dependen una de otra, como ciudad y país: la base las cree independientes, y `create statistics` se lo explica.

**Cuidado:** `explain analyze` **ejecuta** la consulta. Con un `delete`, borra. Envuélvelo en `begin` y `rollback`.

**Qué cedes:** el plan de tu equipo, con cien filas, no dice nada del de producción. Mide con una cantidad parecida.
