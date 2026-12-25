Si un índice va tan bien, ¿por qué no ponerlo en todas las columnas?

Porque cada alta tiene que escribirse en la tabla **y en cada índice**, en su sitio exacto.

{{paso 4}}

Medido en este equipo, añadiendo 200.000 pedidos a una tabla de un millón:

| Índices, además de la clave primaria | Tiempo |
|---|---|
| ninguno | 0,26 s |
| cuatro | 1,68 s |

Y ocupan: el de `(cliente_id, creado)` medía 30 MB para una tabla de 58.

## Los que sobran

- **El que nadie usa.** Lo creó alguien «por si acaso» y cobra en cada alta. PostgreSQL apunta cuántas veces se ha usado cada uno, en la vista `pg_stat_user_indexes`.
- **El repetido.** `(cliente_id)` cuando ya existe `(cliente_id, creado)`.
- **El que no descarta.** `estado` solo tiene dos valores y casi todas las filas comparten uno. Para buscar «entregado» la base ni lo mirará.

El último tiene un matiz: si solo buscas los pocos pendientes, sí compensa, y se puede indexar únicamente esos: `create index … on pedidos (creado) where estado = 'pendiente'`. Pequeño y barato.

## La regla

No se indexa por columnas. Se indexa **por consultas**: coge las que más se repiten, míralas con `explain` y pon los menos índices que las cubran.

## Lo que cedes

Es un cambio de tiempo: lees antes a cambio de escribir más despacio. En una tienda se mira mucho más de lo que se compra, y sale a cuenta. En un sistema que apunta millones de sucesos y casi nunca los consulta, al revés.
