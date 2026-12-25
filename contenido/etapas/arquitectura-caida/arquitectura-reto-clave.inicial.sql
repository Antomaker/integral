create table clientes (
    id     int primary key,
    nombre text not null
);
insert into clientes values (1, 'Ana'), (2, 'Luis');

-- Lo que llegó durante la caída. No lo cambies.
create table intentos (
    llegada    int generated always as identity,
    clave      uuid not null,
    cliente_id int not null references clientes (id),
    total      numeric(10, 2) not null
);
insert into intentos (clave, cliente_id, total) values
    ('00000000-0000-0000-0000-00000000000a', 1, 52),
    ('00000000-0000-0000-0000-00000000000a', 1, 52),
    ('00000000-0000-0000-0000-00000000000b', 2, 18),
    ('00000000-0000-0000-0000-00000000000c', 1, 52),
    ('00000000-0000-0000-0000-00000000000a', 1, 52),
    ('00000000-0000-0000-0000-00000000000b', 2, 18);

-- Añade la regla que falta.
create table pedidos (
    id         int generated always as identity primary key,
    clave      uuid,
    cliente_id int not null references clientes (id),
    total      numeric(10, 2) not null
);

-- Copia aquí cada compra, una sola vez.
insert into pedidos (clave, cliente_id, total)
select clave, cliente_id, total
from intentos;
