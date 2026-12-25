create table productos (id int primary key, nombre text not null, precio numeric(10, 2) not null);
create table clientes (id int primary key, correo text not null, pais text not null);
create table pedidos (id int primary key, cliente_id int not null references clientes (id), estado text not null, total numeric(10, 2) not null);

grant all on productos, clientes, pedidos to tienda_web, informes;

-- Escribe aquí.
