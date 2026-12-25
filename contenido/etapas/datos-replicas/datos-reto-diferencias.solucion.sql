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

create view diferencias as
select coalesce(o.id, c.id) as id,
       case
           when c.id is null then 'falta'
           when o.id is null then 'sobra'
           else 'distinto'
       end as problema
from original o
full join copia c on c.id = o.id
where c.id is null
   or o.id is null
   or o.precio <> c.precio
   or o.retirado is distinct from c.retirado;
