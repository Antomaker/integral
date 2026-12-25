SQL es el idioma de las bases relacionales. Más adelante Spring lo escribirá por ti, pero necesitas leerlo para saber qué ha hecho.

## Crear la tabla

```sql
create table clientes (
    id     int primary key,
    nombre varchar(100),
    alta   date
);
```

Dentro del paréntesis va una línea por columna: **primero el nombre, después el tipo**, separadas por comas. La última no lleva coma.

| Tipo | Para qué | En Java |
|---|---|---|
| `varchar(100)` | texto de hasta 100 caracteres | `String` |
| `int` | número entero | `int` |
| `numeric(10, 2)` | 10 cifras en total, 2 de ellas decimales | `BigDecimal` |
| `boolean` | verdadero o falso | `boolean` |
| `date` | fecha | `LocalDate` |

El dinero va en `numeric`, por lo mismo que en Java no va en `double`.

## Guardar

```sql
insert into clientes (id, nombre, alta)
values (1, 'Ana', '2026-12-10');
```

Los valores van en el mismo orden que las columnas. El texto y las fechas llevan **comillas simples**; los números, no.

## Leer

```sql
select nombre from clientes;                 -- una columna
select * from clientes where id = 1;         -- todas, con filtro
select * from clientes order by nombre;      -- en orden
```

## Cambiar y borrar

```sql
update clientes set nombre = 'Ana Ruiz' where id = 1;
delete from clientes where id = 1;
```

Sin `where`, las dos afectan a **toda la tabla**. Escribe el `where` antes que lo demás.

## Lo que cedes

La forma se decide antes de guardar nada. Añadir después una columna obliga a cambiar la tabla entera. A cambio, todas las filas tienen los mismos datos.
