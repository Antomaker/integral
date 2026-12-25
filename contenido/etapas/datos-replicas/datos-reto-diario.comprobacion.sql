-- Dos tandas: la segunda trae un cambio repetido de la primera y uno atrasado. aplicar() se llama dos veces en cada una.
insert into copia (id, nombre, existencias, version) values (101, 'Taza', 8, 3), (102, 'Plato', 5, 7);
insert into cambios (id, nombre, existencias, version) values
  (101, 'Taza', 6, 5), (101, 'Taza', 7, 4), (102, 'Plato', 9, 6), (103, 'Libro', 4, 1), (103, 'Libro', 4, 1);
select aplicar();
select aplicar();
create table visto as select 1 as tanda, * from copia;
delete from cambios;
insert into cambios (id, nombre, existencias, version) values
  (101, 'Taza', 7, 4), (102, 'Plato hondo', 3, 10), (103, 'Libro', 0, 2), (102, 'Plato hondo', 4, 9);
select aplicar();
select aplicar();
insert into visto select 2, * from copia;
select tanda, nombre, existencias, version from visto where id > 100 order by tanda, id;
