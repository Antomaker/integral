create table productos (
    id int generated always as identity primary key,
    nombre varchar(100),
    precio numeric(10, 2)
);
