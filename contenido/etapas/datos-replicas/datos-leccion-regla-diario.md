Un encargo parecido al del reto, con otro dominio: el panel de salidas de una estación.

> A la tabla `avisos` llegan los cambios de vía, a veces repetidos o atrasados. Cada uno lleva su `version`. Pásalos al `panel`: los trenes nuevos se añaden, y los que ya están se cambian solo si el aviso es más nuevo.

| avisos: tren | via | version |
|---|---|---|
| 12 | 4 | 2 |
| 12 | 6 | 3 |
| 30 | 1 | 1 |

En el `panel`, el tren 12 está en la vía 2, con versión 1.

## Paso 1. El problema de dentro

El tren 12 sale **dos veces** en `avisos`. Si se mandan las dos, PostgreSQL se niega:

```
ERROR:  ON CONFLICT DO UPDATE command cannot affect row a second time
```

Primero hay que quedarse con una por tren: la de versión más alta.

## Paso 2. Una fila por tren

`distinct on (tren)` deja **la primera** fila de cada tren. ¿Cuál es la primera? La que diga el `order by`:

```sql
select distinct on (tren) tren, via, version
from avisos
order by tren, version desc;
```

Primero se ordena por `tren`, porque `distinct on` lo exige. Después, por `version desc`: la más nueva, delante. Salen `12, 6, 3` y `30, 1, 1`.

Es propio de PostgreSQL. En otras bases se hace de otra forma.

## Paso 3. Añadir o cambiar

```sql
insert into panel (tren, via, version)
select distinct on (tren) tren, via, version
from avisos
order by tren, version desc
on conflict (tren) do update
set via     = excluded.via,
    version = excluded.version;
```

El 30 se añade. El 12 pasa a la vía 6.

## Paso 4. Solo si es más nuevo

Si ahora llega tarde el aviso `12, 4, 2`, la orden de arriba lo mandaría otra vez a la vía 4. Falta una línea al final:

```sql
where excluded.version > panel.version;
```

## Paso 5. Compruébalo

- Ejecútala dos veces: el panel no cambia la segunda. `3 > 3` es falso.
- Mete un aviso viejo: no pasa nada.
- Y mira que `version` está en el `set`. Si se te olvida, el panel cambia de vía pero sigue creyendo que va por la 1, y el siguiente aviso atrasado cuela.
