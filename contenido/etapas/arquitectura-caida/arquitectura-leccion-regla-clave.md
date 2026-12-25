Un encargo parecido al del reto, con otro dominio: las reservas de un cine.

> Tras una caída, la tabla `avisos` contiene todas las peticiones de reserva que llegaron. Muchas están repetidas porque la web reintentó. Guarda cada reserva **una sola vez** y deja la tabla preparada para que no vuelva a pasar.

| clave | persona | sala |
|---|---|---|
| a1… | Ana | 3 |
| a1… | Ana | 3 |
| b2… | Ana | 3 |

## Paso 1. ¿Qué es una repetición?

Las tres filas dicen lo mismo, pero solo las **dos primeras** comparten clave. La tercera es otra reserva de Ana: quiere dos butacas.

Por eso no vale quitar las filas iguales con `select distinct persona, sala`: dejaría una sola. Lo que se repite es **la clave**.

## Paso 2. La regla, en la tabla

```sql
create table reservas (
    id      int generated always as identity primary key,
    clave   uuid not null unique,
    persona text not null,
    sala    int  not null
);
```

`not null` importa: `unique` deja pasar todos los `null` que quieras, porque para SQL dos `null` no son iguales.

## Paso 3. Copiar de una tabla a otra

`insert` no siempre lleva `values`. También puede recibir lo que devuelve un `select`:

```sql
insert into reservas (clave, persona, sala)
select clave, persona, sala
from avisos;
```

Las columnas se corresponden **por orden**, no por nombre. Tal cual, falla: la segunda fila repite clave y la base rechaza **todas**.

## Paso 4. Qué hacer con las repetidas

Se añade al final, después del `select`:

```sql
on conflict (clave) do nothing;
```

Quedan dos reservas, `a1` y `b2`. Y si ejecutas otra vez la misma orden, siguen siendo dos: ya es idempotente.
