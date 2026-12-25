Nadie quiere todos sus pedidos desde 2019. La petición de verdad es «los diez últimos»:

```sql
select * from pedidos
where cliente_id = 42
order by creado desc
limit 10;
```

Con el índice de `cliente_id`, la base encuentra los 50 de ese cliente, los **ordena** y tira 40. Mejor que antes, pero sigue trabajando de más.

Un índice puede llevar varias columnas:

```sql
create index pedidos_cliente_creado on pedidos (cliente_id, creado desc);
```

Ahora están ordenados por cliente y, **dentro de cada cliente**, por fecha. Va al cliente 42, lee diez seguidos y para. Sin ordenar nada.

{{paso 3}}

## El orden de las columnas manda

Piensa en una guía telefónica: apellido y después nombre. Encuentras enseguida a «Ruiz, Ana», y a todos los Ruiz. Pero a todas las Anas, no: están repartidas por todo el libro.

Con `(cliente_id, creado)`:

| Buscas por | ¿Sirve? |
|---|---|
| `cliente_id` | sí |
| `cliente_id` y `creado` | sí |
| solo `creado` | no: es buscar por el nombre |

La regla práctica: **primero lo que comparas con `=`, después lo que ordenas**.

Y como ese índice ya sirve para buscar solo por cliente, el de `cliente_id` a secas sobra. Uno bien pensado sustituye a dos.

## Cuando envuelves la columna

```sql
select * from clientes where lower(correo) = 'ana@tienda.example';
```

`lower` pasa el texto a minúsculas. Un índice sobre `correo` no sirve aquí: guarda `Ana@Tienda.example`, y tú buscas otra cosa. Se indexa **lo mismo que buscas**:

```sql
create index clientes_correo on clientes (lower(correo));
```

Y si además no debe repetirse, `create unique index`. Entonces `ANA@tienda.example` y `ana@tienda.example` cuentan como el mismo correo.

## Lo que cedes

Es un índice hecho a medida de una consulta. Si mañana la pantalla ordena por importe, no vale, y habrá que decidir si esa pantalla merece el suyo.
