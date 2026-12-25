`cliente_id` es un número. Nada impide escribir un 99, aunque no haya ningún cliente 99. Ese pedido sería **huérfano**: existe, pero no es de nadie.

Una **clave foránea** lo impide. Se escribe con `references`, detrás del tipo:

```sql
create table clientes (
    id     int generated always as identity primary key,
    nombre varchar(100) not null
);

create table pedidos (
    id         int generated always as identity primary key,
    cliente_id int not null references clientes (id)
);
```

Se lee «`cliente_id` tiene que ser el `id` de algún cliente». Si no lo es, la fila no entra:

```sql
insert into clientes (nombre) values ('Ana');    -- recibe el id 1
insert into pedidos (cliente_id) values (1);     -- entra
insert into pedidos (cliente_id) values (99);    -- error: no hay cliente 99
```

Dos consecuencias:

- La tabla apuntada **se crea antes**. Primero `clientes`, después `pedidos`.
- `references` deja pasar un `null`, igual que `check`. Si el pedido siempre tiene cliente, hace falta también `not null`.

{{paso 1}}

## ¿Y si borras lo apuntado?

La clave vigila en los dos sentidos. Si borras a Ana, sus pedidos quedarían huérfanos, así que la base **se niega**:

```sql
delete from clientes where id = 1;    -- error: aún tiene pedidos
```

Es lo que pasa si no dices nada, y suele ser lo correcto. Pero a veces lo de dentro no tiene sentido sin lo de fuera. Una etiqueta pegada a un pedido, sin el pedido, no es nada:

```sql
create table etiquetas (
    pedido_id int references pedidos (id) on delete cascade,
    texto     varchar(30),
    primary key (pedido_id, texto)
);
```

`on delete cascade` significa «si se borra el pedido, borra también esto».

| Pregúntate | Escribe |
|---|---|
| ¿Tiene sentido por su cuenta? | solo `references` |
| ¿Es una parte de lo otro? | `references … on delete cascade` |

## Lo que cedes

Cada vez que guardas, la base va a mirar la otra tabla. Y `cascade` borra sin preguntar: puesto en el sitio equivocado, borrar un cliente se lleva años de ventas.
