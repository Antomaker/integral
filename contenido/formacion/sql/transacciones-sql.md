Pasar 10 € de una cuenta a otra son dos cambios. Si el segundo falla, el primero no puede quedarse. Una **transacción** los convierte en uno:

```sql
create table cuentas (id integer primary key, saldo integer not null check (saldo >= 0));
insert into cuentas values (1, 100), (2, 0);

begin;
update cuentas set saldo = saldo - 10 where id = 1;
update cuentas set saldo = saldo + 10 where id = 2;
commit;
```

Hasta el `commit`, nadie más ve el cambio. Con `rollback`, no ha pasado nada. Sin `begin`, cada orden es su propia transacción.

## ACID, en claro

| Letra | Promesa |
|---|---|
| **A**tomicidad | todo o nada |
| **C**onsistencia | al terminar, se cumplen las reglas de la tabla |
| a**I**slamiento | lo que otros tienen a medias no te estorba; cuánto, se elige |
| **D**urabilidad | tras el `commit`, sobrevive a un apagón |

## Después de un error

En PostgreSQL, un fallo estropea la transacción entera. Lo siguiente, aunque esté bien, recibe `current transaction is aborted`, y el `commit` del final se convierte en un `rollback`.

Si un fallo es esperable, pon un **punto de guardado** antes:

```sql
begin;
insert into cuentas values (3, 50);
savepoint antes;
insert into cuentas values (1, 0);   -- falla: el 1 ya existe
rollback to antes;
insert into cuentas values (4, 50);
commit;                              -- se guardan la 3 y la 4
```

Para «si ya existe, no pasa nada» hay algo más simple: `insert … on conflict do nothing`.

## También con las tablas

En PostgreSQL, `create table` y `alter table` van dentro de la transacción. Si algo falla a mitad, se deshacen también. En otras bases, como MySQL, no.

## Corta

Dentro de una transacción no se espera a nadie: ni a una persona, ni a una API de pagos. Mientras está abierta retiene filas bloqueadas y una conexión.

**Qué cedes:** la transacción protege la base, no el resto del mundo. Un correo enviado a mitad no vuelve con el `rollback`.
