Tres órdenes cambian datos, y dos de ellas pueden arruinarte la tarde.

```sql
insert into usuarios (nombre, activo) values ('Ana', true);

update usuarios set activo = false where id = 7;

delete from usuarios where id = 7;
```

## El WHERE olvidado

`update usuarios set activo = false` **sin `WHERE`** no falla: desactiva **todas** las filas. `delete from usuarios` las borra todas. La base hace exactamente lo que le pides.

Tres costumbres que salvan:

1. Escribe primero el `select` con ese `where` y mira qué filas salen.
2. Trabaja dentro de una **transacción**:

```sql
begin;
update usuarios set activo = false where id = 7;
-- mira cuántas filas ha tocado
commit;      -- o rollback, y aquí no ha pasado nada
```

3. Ten copia, y comprueba alguna vez que se puede recuperar.

## Todo o nada

Entre `begin` y `commit`, o se aplica todo o no se aplica nada. Es lo que necesita «quitar del stock y crear el pedido»: a medias no sirve.

**Qué cedes:** mientras la transacción está abierta, las filas que has tocado quedan bloqueadas para otros. Que sea corta.
