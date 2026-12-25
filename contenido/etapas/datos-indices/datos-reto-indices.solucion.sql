create table clientes (
    id     int primary key,
    correo text not null
);
create table pedidos (
    id         int primary key,
    cliente_id int not null references clientes (id),
    estado     text not null,
    creado     timestamp not null
);
create index pedidos_estado on pedidos (estado);

-- 500 clientes y 20.000 pedidos. No cambies los datos.
insert into clientes
select n, 'Cliente' || n || '@Tienda.example' from generate_series(1, 500) n;

insert into pedidos
select n, 1 + (n * 79) % 500, case when n % 20 = 0 then 'pendiente' else 'entregado' end, timestamp '2026-12-01' - n * interval '1 minute'
from generate_series(1, 20000) n;

drop index pedidos_estado;
create index pedidos_cliente_creado on pedidos (cliente_id, creado desc);
create unique index clientes_correo on clientes (lower(correo));
