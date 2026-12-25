create table copia (
    id          int primary key,
    nombre      varchar(100) not null,
    existencias int not null,
    version     int not null
);

create table cambios (
    llegada     int generated always as identity primary key,
    id          int not null,
    nombre      varchar(100) not null,
    existencias int not null,
    version     int not null
);

-- El taller llamará a aplicar() varias veces. Cambia solo la orden que hay entre los dos $$.
create function aplicar() returns void language sql as $$

insert into copia (id, nombre, existencias, version)
select distinct on (id) id, nombre, existencias, version
from cambios
order by id, version desc
on conflict (id) do update
set nombre      = excluded.nombre,
    existencias = excluded.existencias,
    version     = excluded.version
where excluded.version > copia.version;

$$;
