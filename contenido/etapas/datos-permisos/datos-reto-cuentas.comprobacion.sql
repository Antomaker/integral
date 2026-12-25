select cuenta, tabla, coalesce(string_agg(permiso, ', ' order by permiso), 'nada') as puede
from (
  select c.cuenta, t.tabla, case when has_table_privilege(c.cuenta, t.tabla, v.verbo) then v.verbo
    else (select v.verbo || ' (' || string_agg(a.attname, ', ' order by a.attnum) || ')' from pg_attribute a
          where v.verbo in ('select', 'insert', 'update') and a.attrelid = t.tabla::regclass and a.attnum > 0 and has_column_privilege(c.cuenta, t.tabla, a.attname, case when v.verbo in ('select', 'insert', 'update') then v.verbo else 'select' end)
          having count(*) > 0) end as permiso
  from (values ('tienda_web'), ('informes')) c (cuenta)
  cross join (values ('productos'), ('clientes'), ('pedidos')) t (tabla)
  cross join (values ('select'), ('insert'), ('update'), ('delete'), ('truncate')) v (verbo)
) p
group by cuenta, tabla
order by cuenta desc, tabla;
