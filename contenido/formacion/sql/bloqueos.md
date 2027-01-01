Cuando cambias una fila, la base la **bloquea** hasta que terminas. Quien quiera cambiarla, espera. Quien solo lee, **no**: ve la versión anterior.

## Reservar antes de decidir

Si entre leer y escribir hay que pensar, lee bloqueando:

```sql
begin;
select total from pedidos where id = 1 for update;
-- tu programa decide
update pedidos set total = 45 where id = 1;
commit;
```

Otro `for update` sobre esa fila espera al `commit`. Así se evita la actualización perdida cuando la cuenta no cabe en un `update`.

## Interbloqueo

| A | B |
|---|---|
| bloquea la fila 1 | bloquea la fila 2 |
| quiere la 2: espera | quiere la 1: espera |

No acabarían nunca. PostgreSQL lo detecta, por defecto al cabo de un segundo, y cancela una: `deadlock detected`. La otra sigue.

Se evita bloqueando **siempre en el mismo orden**, por ejemplo por `id`. Y quien recibe el error, reintenta.

## Una cola de tareas

Varios trabajadores cogen tareas de una tabla, sin repetir y sin esperarse:

```sql
begin;
select id from pedidos
where estado = 'pendiente'
order by id
limit 2
for update skip locked;
-- hacer el trabajo y marcarlo
commit;
```

`skip locked` se salta las que ya tiene otro. Si un trabajador se cae, su transacción se deshace y la tarea vuelve a estar libre.

`nowait` es lo contrario de esperar: si está ocupada, da error en el momento.

## No esperar para siempre

```sql
set lock_timeout = '2s';
```

Por defecto no hay límite. Con esto, la orden falla a los dos segundos y puedes responder algo.

**La alternativa sin bloquear:** una columna `version`. Actualizas con `where id = 1 and version = 7` y sumas uno. Si cambia 0 filas, alguien se adelantó. En JPA es `@Version`.

**Qué cedes:** bloquear es seguro y hace cola. La versión no hace cola, pero quien llega tarde repite. Si chocan poco, versión; si chocan mucho, bloqueo.
