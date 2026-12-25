create table clientes (
    id     int generated always as identity primary key,
    nombre varchar(100) not null
);

create table productos (
    id     int generated always as identity primary key,
    nombre varchar(100) not null,
    precio numeric(10, 2) not null check (precio >= 0)
);

create table pedidos (
    id         int generated always as identity primary key,
    cliente_id int not null references clientes (id)
);

create table lineas (
    pedido_id   int references pedidos (id) on delete cascade,
    producto_id int references productos (id),
    cantidad    int not null check (cantidad >= 1),
    precio      numeric(10, 2) not null check (precio >= 0),
    primary key (pedido_id, producto_id)
);

create view totales as
select p.id as pedido, c.nombre as cliente,
       coalesce(sum(l.cantidad), 0) as unidades,
       coalesce(sum(l.cantidad * l.precio), 0) as total
from pedidos p
join clientes c on c.id = p.cliente_id
left join lineas l on l.pedido_id = p.id
group by p.id, c.nombre;
