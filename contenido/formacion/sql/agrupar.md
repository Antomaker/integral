`SELECT` pregunta. Se lee casi como una frase: de dónde, qué filas y qué columnas.

```sql
select nombre, pais
from usuarios
where edad >= 18
order by nombre
limit 10;
```

## Resumir con GROUP BY

Para «cuántos usuarios hay por país», se hacen montones y se cuenta cada uno:

```sql
select pais, count(*) as cuantos
from usuarios
group by pais;
```

Junto a `count`, `sum`, `avg`, `min` y `max`, en el `SELECT` solo puedes poner columnas que estén en el `GROUP BY`. Cualquier otra tendría varios valores por montón, y la base no sabría cuál darte.

## Dos filtros, en dos momentos

- `WHERE` filtra **filas, antes** de hacer los montones.
- `HAVING` filtra **montones, después**.

```sql
select pais, count(*)
from usuarios
where activo
group by pais
having count(*) > 100;
```

Piensa el orden real: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY`. Por eso un `count(*)` dentro de `WHERE` da error: todavía no hay nada contado.

**Qué cedes:** agrupar recorre todas las filas que pasan el filtro. Cuanto más recorte el `WHERE`, menos trabajo.
