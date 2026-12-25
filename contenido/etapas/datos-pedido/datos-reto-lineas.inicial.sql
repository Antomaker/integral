create table clientes (
    id     int generated always as identity primary key,
    nombre varchar(100) not null
);

create table productos (
    id     int generated always as identity primary key,
    nombre varchar(100) not null,
    precio numeric(10, 2) not null check (precio >= 0)
);

-- A partir de aquí, añade las reglas.
create table pedidos (
    id         int generated always as identity primary key,
    cliente_id int
);

create table lineas (
    pedido_id   int,
    producto_id int,
    cantidad    int,
    precio      numeric(10, 2)
);
