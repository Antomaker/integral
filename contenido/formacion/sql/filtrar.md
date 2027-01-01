Las consultas de este camino usan dos tablas, `clientes` y `pedidos`:

```sql
select nombre, email
from clientes
where pais = 'ES'
order by nombre
limit 10;
```

`where` elige filas, `order by` las ordena y `limit` corta. Sin `order by`, la base devuelve las filas **en el orden que quiera**, y puede cambiar de un día a otro.

## NULL no es un valor

`NULL` significa «no se sabe». Comparar con algo que no se sabe no da ni verdadero ni falso, y `where` solo deja pasar lo verdadero:

```sql
select nombre from clientes where pais = null;       -- nada, nunca
select nombre from clientes where pais is null;      -- los que no tienen país
select nombre from clientes where pais <> 'ES';      -- pierde a los que no tienen país
select nombre from clientes where pais is distinct from 'ES'; -- estos sí los trae
```

La tercera es el error que más se escapa: nadie avisa de las filas que faltan.

## Fechas: cierra por abajo, abre por arriba

`between` incluye los dos extremos. Con una fecha y hora, «hasta el 28» significa hasta las 00:00 del 28, y pierdes ese día entero:

```sql
select id, total from pedidos
where fecha >= '2026-02-01' and fecha < '2026-03-01';
```

## Un nombre que aún no existe

```sql
select total * 1.21 as con_iva from pedidos where total * 1.21 > 40;
```

No puedes escribir `where con_iva > 40`: el `where` se resuelve antes que el `select`, y da error. En `order by` sí vale, porque va después.

**Qué cedes:** `select *` es cómodo para mirar. En un programa, nombra las columnas: traes menos datos y no te sorprende una columna nueva.
