El tipo de una columna decide qué puede guardar y qué errores evita.

```sql
create table facturas (
    id       bigint generated always as identity primary key,
    numero   text not null,
    importe  numeric(10, 2) not null,
    emitida  timestamptz not null default now(),
    pagada   boolean not null default false
);
```

## Dinero: numeric

```sql
select 0.1::float8 + 0.2::float8 as aproximado, 0.1 + 0.2 as exacto;
```

El primero da `0.30000000000000004`; el segundo, `0.3`. `float8` guarda aproximaciones: bien para medir, mal para cobrar. `numeric(10, 2)` son diez cifras en total, dos de ellas decimales.

Y cuidado al dividir: `7 / 2` da `3`, porque los dos son enteros. `7 / 2.0` da `3.5`.

## Momentos: timestamptz

`timestamptz` guarda un **instante**. No guarda la zona: la usa para convertir al entrar y al salir. El mismo pedido se ve a las 10:00 en UTC y a las 05:00 en Bogotá.

`timestamp`, sin zona, guarda lo que marca un reloj sin decir de dónde, y **descarta sin avisar** el desfase que le escribas.

## Texto: text

En PostgreSQL, `text` y `varchar(50)` rinden igual. El número solo sirve si 50 es una regla de verdad.

## El identificador

`generated always as identity` numera solo y rechaza que escribas tú el número. Los números **tienen huecos**: uno usado en una transacción que se deshace no se recupera. No sirven para numerar facturas.

`integer` llega a 2.147.483.647. Si la tabla puede crecer mucho, `bigint` desde el principio: cambiarlo luego obliga a reescribirla.

**Qué cedes:** `numeric` calcula más despacio que `float8`. Al cobrar, ese tiempo se paga con gusto.
