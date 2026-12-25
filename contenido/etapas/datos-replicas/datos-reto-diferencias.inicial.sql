create table original (
    id       int primary key,
    precio   numeric(10, 2) not null,
    retirado date
);

create table copia (
    id       int primary key,
    precio   numeric(10, 2) not null,
    retirado date
);

-- Esta vista solo ve los precios, y solo los de los productos que están en las dos.
create view diferencias as
select o.id, 'distinto' as problema
from original o
join copia c on c.id = o.id
where o.precio <> c.precio;
