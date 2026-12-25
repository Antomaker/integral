-- La taza costaba 20 cuando se vendió y hoy cuesta 25. Ana tiene dos pedidos: agrupar por su nombre los mezclaría.
insert into clientes (id, nombre) overriding system value values (101, 'Ana'), (102, 'Luis');
insert into productos (id, nombre, precio) overriding system value values (101, 'Taza', 25), (102, 'Plato', 12.50);
insert into pedidos (id, cliente_id) overriding system value values (101, 101), (102, 102), (103, 101), (104, 102);
insert into lineas (pedido_id, producto_id, cantidad, precio) values (101, 101, 2, 20), (101, 102, 1, 12.50), (103, 101, 1, 25), (103, 102, 2, 12.50), (104, 102, 4, 12.50);
select 'Pedido ' || pedido as fila, cliente, unidades, total from totales where pedido > 100 order by pedido, unidades;
