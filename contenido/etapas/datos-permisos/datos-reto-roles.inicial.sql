create table usuarios (
    id     int primary key,
    correo text not null unique,
    activo boolean not null default true
);
create table roles (
    nombre text primary key
);

-- Escribe aquí las dos tablas y la vista.
