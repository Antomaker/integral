create function entra(orden text) returns boolean language plpgsql as $$
begin
  execute orden;
  return true;
exception when check_violation or not_null_violation then
  return false;
end $$;
select caso, entra('insert into productos (nombre, precio) values ' || valores) as entra
from (values
  (1, 'Taza a 19.90', '(''Taza'', 19.90)'),
  (2, 'Muestra gratis', '(''Muestra'', 0)'),
  (3, 'Precio negativo', '(''Taza'', -1)'),
  (4, 'Sin precio', '(''Taza'', null)'),
  (5, 'Sin nombre', '(null, 5)'),
  (6, 'Nombre vacío', '('''', 5)')
) as casos (orden, caso, valores)
order by orden;
