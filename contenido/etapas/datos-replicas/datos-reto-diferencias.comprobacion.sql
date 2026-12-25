insert into original (id, precio, retirado) values (101, 20, null), (102, 12, null), (103, 18, '2026-11-01'), (104, 9, null), (105, 30, '2026-10-01'), (106, 7, '2026-09-01');
insert into copia (id, precio, retirado) values (101, 20, null), (102, 15, null), (103, 18, '2026-11-01'), (105, 30, null), (106, 7, '2026-09-02'), (107, 5, null), (108, 2, '2026-01-01');
insert into original (id, precio, retirado) values (109, 4, null);
insert into copia (id, precio, retirado) values (109, 4, '2026-12-01');
select id, problema from diferencias where id > 100 order by id;
