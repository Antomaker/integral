`JOIN` junta filas de dos tablas que se corresponden.

```sql
select u.nombre, c.importe
from usuarios u
join compras c on c.usuario_id = u.id;
```

`on` dice cómo casan. `u` y `c` son apodos para no repetir el nombre entero.

## ¿Y quien no ha comprado nada?

- `JOIN` (o `INNER JOIN`): solo las parejas completas. Quien no tiene compras **desaparece**.
- `LEFT JOIN`: **todas** las filas de la izquierda. Donde no hay pareja, la derecha llega en `NULL`.

```sql
select u.nombre, count(c.id) as compras
from usuarios u
left join compras c on c.usuario_id = u.id
group by u.id, u.nombre;
```

Aquí importa contar `c.id` y no `*`: `count(*)` contaría 1 para quien no compró, porque su fila existe. `count(c.id)` se salta los `NULL` y da 0.

**La trampa:** si tras un `LEFT JOIN` escribes `where c.importe > 10`, vuelves a perder a los que no tienen compras, porque `NULL > 10` no es verdadero. Esa condición va en el `on`.

**Qué cedes:** cada `JOIN` es trabajo en cada lectura. Con índices en las claves suele salir barato; sin ellos, no.
