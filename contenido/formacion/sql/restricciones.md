Tu programa comprueba los datos. También lo hará el siguiente programa, o quizá no. Una regla en la tabla vale **para todos**:

```sql
create table cupones (
    codigo     text primary key,
    descuento  integer not null check (descuento between 1 and 90),
    email      text unique,
    cliente_id integer references clientes (id) on delete set null
);
```

- `not null`: el dato es obligatorio.
- `check`: una condición sobre la fila.
- `unique`: no se repite.
- `references`: tiene que existir en la otra tabla.

## Lo que dejan pasar

`check` solo rechaza lo **falso**. Con un `NULL`, la condición no es falsa, y la fila entra. Por eso `descuento` lleva también `not null`.

`unique` admite **varios** `NULL`: para la base, dos desconocidos no son iguales. Si solo quieres uno, desde PostgreSQL 15 existe `unique nulls not distinct`.

## Cuando se borra al de arriba

Si borras un cliente que tiene pedidos, por defecto la base se niega. Puedes elegir otra cosa:

| Regla | Qué pasa con las filas que apuntaban |
|---|---|
| sin nada | el borrado falla |
| `on delete cascade` | se borran también |
| `on delete set null` | se quedan, sin dueño |

`cascade` va bien para lo que no tiene sentido solo, como las líneas de un pedido. Para facturas, no: borrarías la contabilidad con el cliente.

## ¿Por qué no basta con mirar antes?

Dos personas se registran a la vez con el mismo correo. Las dos preguntan «¿existe?», las dos leen que no y las dos insertan. Solo `unique` lo impide, porque se comprueba **al escribir**.

**Qué cedes:** cada regla cuesta un poco en cada escritura, y el mensaje de error es para programadores. Tu aplicación tiene que traducirlo.
