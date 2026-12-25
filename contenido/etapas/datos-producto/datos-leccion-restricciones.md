Con solo los tipos, la tabla `clientes` acepta un cliente sin nombre. Las **restricciones** son las reglas que la base comprueba en cada fila, venga de donde venga.

```sql
create table cupones (
    codigo     varchar(20) primary key,
    porcentaje int not null check (porcentaje between 1 and 100)
);
```

Se escriben detrás del tipo, una tras otra y sin comas entre ellas.

| Restricción | Rechaza |
|---|---|
| `primary key` | que el valor se repita o falte |
| `not null` | que el dato falte |
| `check (…)` | una fila que no cumpla la condición |
| `unique` | un valor que ya tiene otra fila |

Aunque alguien escriba en la tabla sin pasar por tu Java, un cupón del 500 % no entra.

{{paso 1}}

`check` solo mira la fila que se guarda. `unique` la compara con las demás: sirve para que dos clientes no compartan correo, `correo text unique`.

{{paso 2}}

## `check` deja pasar lo que falta

`null` significa «no se sabe». Preguntar si algo desconocido es mayor que cero tampoco da una respuesta, y `check` **solo rechaza cuando la respuesta es falso**.

Por eso `check (porcentaje >= 1)` acepta un `null`. Si el dato es obligatorio, hacen falta las dos: `not null` y `check`.

## Que la base numere por ti

```sql
id int generated always as identity primary key
```

La base pone 1, 2, 3… y tú no escribes ese valor en el `insert`. Verás también `serial` en código antiguo: hace algo parecido.

## Lo que cedes

Cada regla se comprueba en cada escritura, y cambiarla exige modificar la tabla. A cambio, no hay forma de guardar un dato que la incumpla.
