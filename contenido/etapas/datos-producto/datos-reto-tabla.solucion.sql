create table productos (
    id int generated always as identity primary key,
    nombre varchar(100) not null check (trim(nombre) <> ''),
    precio numeric(10, 2) not null check (precio >= 0)
);
