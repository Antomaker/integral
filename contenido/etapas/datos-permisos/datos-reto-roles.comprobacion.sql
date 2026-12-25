insert into usuarios values (1, 'ana@tienda.example', true), (2, 'luis@tienda.example', true), (3, 'eva@tienda.example', false), (4, 'nuevo@tienda.example', true);
insert into roles values ('atencion'), ('almacen');
insert into roles_permisos (rol, permiso) values ('atencion', 'pedidos:ver'), ('atencion', 'pedidos:devolver'), ('almacen', 'pedidos:ver'), ('almacen', 'existencias:cambiar');
insert into usuarios_roles (usuario_id, rol) values (1, 'atencion'), (1, 'almacen'), (2, 'almacen'), (3, 'atencion');
create table casos (orden int generated always as identity, caso text, resultado text);
create function intenta(nombre text, orden_sql text) returns void language plpgsql as $$
begin
  execute orden_sql;
  insert into casos (caso, resultado) values (nombre, 'entra');
exception when unique_violation or foreign_key_violation then
  insert into casos (caso, resultado) values (nombre, 'rechazado');
end $$;
insert into casos (caso, resultado)
select 'Puede ' || u.correo, coalesce((select string_agg(p.permiso, ', ' order by p.permiso) from permisos_de_usuario p where p.correo = u.correo), 'nada')
from usuarios u order by u.id;
select intenta('El mismo rol dos veces', $$insert into usuarios_roles (usuario_id, rol) values (1, 'atencion')$$);
select intenta('Un rol que no existe', $$insert into usuarios_roles (usuario_id, rol) values (2, 'jefe')$$);
select intenta('El mismo permiso dos veces', $$insert into roles_permisos (rol, permiso) values ('almacen', 'pedidos:ver')$$);
select intenta('Permiso para un rol que no existe', $$insert into roles_permisos (rol, permiso) values ('jefe', 'todo')$$);
do $$
begin
  delete from usuarios where id = 2;
  insert into casos (caso, resultado) select 'Borrar a Luis deja', count(*) || ' de sus roles' from usuarios_roles where usuario_id = 2;
exception when foreign_key_violation then
  insert into casos (caso, resultado) values ('Borrar a Luis deja', 'un error: todavía tiene roles');
end $$;
select caso, resultado from casos order by orden;
