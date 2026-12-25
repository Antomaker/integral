El muro enseña veinte publicaciones y, al bajar, las veinte siguientes. Lo primero que se escribe es esto:

```sql
select id from publicaciones order by id desc limit 20 offset 20;
```

Tiene dos problemas.

## Se repiten

Has visto las publicaciones 100, 99 y 98. Mientras lees llegan dos nuevas. Pides la página siguiente, «sáltate tres», y los tres primeros son ahora 102, 101 y 100. Te devuelve **99 y 98 otra vez**.

## Va cada vez más lento

«Sáltate 500.000» obliga a la base a recorrerlas. Con un millón de filas en PostgreSQL 16:

| Consulta | Filas recorridas | Tiempo |
|---|---|---|
| `offset 500000 limit 20` | 500.020 | 99,6 ms |
| `where id < 500001 limit 20` | 20 | 0,04 ms |

## El cursor

En vez de «sáltate tantas», di **por dónde ibas**:

```sql
select id from publicaciones where id < :ultimo order by id desc limit 20;
```

Usa el índice para ir directo, y las nuevas no mueven nada, porque entran por arriba.

En la API, el servidor devuelve ese punto y el cliente lo manda de vuelta sin interpretarlo:

```json
{ "publicaciones": [ … ], "siguiente": "eyJpZCI6OTh9" }
```

`siguiente` vacío significa que no hay más.

## Si ordenas por fecha

Dos publicaciones pueden tener la misma. Con `fecha < :ultima` te saltarías una. Añade el id para desempatar, y un índice con las dos columnas:

```sql
where (fecha, id) < (:ultima_fecha, :ultimo_id)
order by fecha desc, id desc
```

En Spring Data, `Pageable` con número de página usa `offset`. Para el cursor existe el desplazamiento por clave, con `ScrollPosition.keyset()`; aquí no lo hemos ejecutado.

**Qué cedes:** con cursor no puedes ir a la página 7 ni decir cuántas hay. En un muro no importa. En un panel con cien facturas, `offset` está bien.

**En la entrevista:** «¿Cómo paginas una lista que cambia?» «Con un cursor sobre una clave única y ordenada, no con `offset`».
