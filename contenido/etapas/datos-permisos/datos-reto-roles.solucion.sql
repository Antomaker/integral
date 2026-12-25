create table usuarios (
    id     int primary key,
    correo text not null unique,
    activo boolean not null default true
);
create table roles (
    nombre text primary key
);

create table usuarios_roles (
    usuario_id int  not null references usuarios (id) on delete cascade,
    rol        text not null references roles (nombre),
    primary key (usuario_id, rol)
);
create table roles_permisos (
    rol     text not null references roles (nombre) on delete cascade,
    permiso text not null,
    primary key (rol, permiso)
);
create view permisos_de_usuario as
select distinct u.correo, rp.permiso
from usuarios u
join usuarios_roles ur on ur.usuario_id = u.id
join roles_permisos rp on rp.rol = ur.rol
where u.activo;
