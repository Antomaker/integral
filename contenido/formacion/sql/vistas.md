Si copias la misma consulta en cuatro sitios, algún día corregirás tres. Una **vista** le pone nombre:

```sql
create view ventas_por_cliente as
select cliente_id, count(*) as pedidos, sum(total) as total
from pedidos
where estado = 'pagado'
group by cliente_id;

select * from ventas_por_cliente where total > 40;
```

Una vista **no guarda datos**. Es la consulta con un nombre: cada vez que la lees, se ejecuta. Siempre está al día y no es más rápida.

También sirve para enseñar solo una parte: das permiso sobre la vista y no sobre la tabla.

## La que sí guarda

```sql
create materialized view ventas_guardadas as
select cliente_id, sum(total) as total
from pedidos
group by cliente_id;

create unique index on ventas_guardadas (cliente_id);

refresh materialized view concurrently ventas_guardadas;
```

Una **vista materializada** guarda el resultado, como una foto. Con un millón de pedidos, aquí, contar sus filas tardó 1 ms; con la vista normal, 125.

La foto no se actualiza sola. Si cambia un pedido, sigue diciendo lo de antes hasta el próximo `refresh`.

`concurrently` deja leer mientras se renueva. A cambio, exige un índice único; sin él, da error.

## ¿Cuál?

| Necesitas | Usa |
|---|---|
| no repetir una consulta | vista |
| un informe caro que puede ir con una hora de retraso | vista materializada |
| un dato exacto al momento | la consulta, con un buen índice |

## ¿Se puede escribir en una vista?

En las sencillas, de una sola tabla y sin agrupar, sí. Con `group by`, no: la base no sabría qué fila de debajo cambiar.

**Qué cedes:** una vista sobre otra vista sobre otra esconde mucho trabajo. Quien la lee ve una línea y la base hace cinco `join`.
