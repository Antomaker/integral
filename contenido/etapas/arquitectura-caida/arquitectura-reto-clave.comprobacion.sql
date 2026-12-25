create table casos (orden int generated always as identity, caso text, resultado text);
create function probar(nombre text, accion text) returns void language plpgsql as $$
declare filas int;
begin
  execute accion;
  get diagnostics filas = row_count;
  insert into casos (caso, resultado) values (nombre, 'entran ' || filas);
exception when integrity_constraint_violation then
  insert into casos (caso, resultado) values (nombre, 'rechazado');
end $$;
insert into casos (caso, resultado) select 'Pedidos de Ana', count(*)::text from pedidos where cliente_id = 1;
insert into casos (caso, resultado) select 'Pedidos de Luis', count(*)::text from pedidos where cliente_id = 2;
insert into casos (caso, resultado) select 'Claves distintas', count(distinct clave)::text from pedidos;
insert into casos (caso, resultado) select 'Intentos, sin tocar', count(*)::text from intentos;
select probar('La misma clave, otra vez', $$insert into pedidos (clave, cliente_id, total) values ('00000000-0000-0000-0000-00000000000a', 1, 52)$$);
select probar('Un pedido sin clave', 'insert into pedidos (clave, cliente_id, total) values (null, 1, 52)');
select probar('Una compra nueva', $$insert into pedidos (clave, cliente_id, total) values ('00000000-0000-0000-0000-00000000000d', 2, 30)$$);
select caso, resultado from casos order by orden;
