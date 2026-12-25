-- Cada caso depende de los anteriores: se prueban uno a uno, en orden.
create table casos (orden int generated always as identity, caso text, se_acepta boolean);
create function probar(nombre text, accion text) returns void language plpgsql as $$
begin
  execute accion;
  insert into casos (caso, se_acepta) values (nombre, true);
exception when integrity_constraint_violation then
  insert into casos (caso, se_acepta) values (nombre, false);
end $$;
insert into clientes (id, nombre) overriding system value values (101, 'Ana');
insert into productos (id, nombre, precio) overriding system value values (101, 'Taza', 20), (102, 'Plato', 12), (103, 'Libro', 18);
select probar('Pedido de Ana', 'insert into pedidos (id, cliente_id) overriding system value values (101, 101)');
select probar('Pedido sin cliente', 'insert into pedidos (cliente_id) values (null)');
select probar('Pedido de un cliente que no existe', 'insert into pedidos (cliente_id) values (999)');
select probar('2 tazas en el pedido', 'insert into lineas (pedido_id, producto_id, cantidad, precio) values (101, 101, 2, 20)');
select probar('Un regalo a precio 0', 'insert into lineas (pedido_id, producto_id, cantidad, precio) values (101, 102, 1, 0)');
select probar('Línea de un pedido que no existe', 'insert into lineas (pedido_id, producto_id, cantidad, precio) values (999, 101, 1, 20)');
select probar('Línea de un producto que no existe', 'insert into lineas (pedido_id, producto_id, cantidad, precio) values (101, 999, 1, 20)');
select probar('Cantidad 0', 'insert into lineas (pedido_id, producto_id, cantidad, precio) values (101, 103, 0, 18)');
select probar('Sin cantidad', 'insert into lineas (pedido_id, producto_id, cantidad, precio) values (101, 103, null, 18)');
select probar('Precio negativo', 'insert into lineas (pedido_id, producto_id, cantidad, precio) values (101, 103, 1, -1)');
select probar('Sin precio', 'insert into lineas (pedido_id, producto_id, cantidad, precio) values (101, 103, 1, null)');
select probar('La taza, otra vez en el mismo pedido', 'insert into lineas (pedido_id, producto_id, cantidad, precio) values (101, 101, 1, 20)');
select probar('Borrar un producto vendido', 'delete from productos where id = 101');
select probar('Borrar el pedido de Ana', 'delete from pedidos where id = 101');
select probar('Borrar la taza, ya sin pedidos', 'delete from productos where id = 101');
select caso, se_acepta from casos order by orden;
