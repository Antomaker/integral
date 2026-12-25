analyze clientes;
analyze pedidos;
create table casos (orden int generated always as identity, caso text, resultado text);
-- Con las columnas al revés también usa el índice, pero lo recorre entero: se nota en las páginas leídas.
create function camino(consulta text) returns text language plpgsql as $$
declare
  plan jsonb;
  paginas int;
begin
  execute 'explain (analyze, buffers, format json) ' || consulta into plan;
  paginas := (plan -> 0 -> 'Plan' ->> 'Shared Hit Blocks')::int + (plan -> 0 -> 'Plan' ->> 'Shared Read Blocks')::int;
  return case
    when plan::text like '%"Seq Scan"%' then 'recorre toda la tabla'
    when plan::text like '%Sort"%' then 'usa un índice, pero tiene que ordenar'
    when plan::text like '%"Filter":%' then 'lee filas que no valen'
    when paginas > 25 then 'recorre casi todo el índice'
    else 'va directa'
  end;
end $$;
insert into casos (caso, resultado) select 'Los 10 últimos pedidos de un cliente', camino('select * from pedidos where cliente_id = 42 order by creado desc limit 10');
insert into casos (caso, resultado) select 'Un cliente por su correo', camino('select * from clientes where lower(correo) = ''cliente7@tienda.example''');
insert into casos (caso, resultado) select 'Índices en pedidos', count(*)::text from pg_indexes where schemaname = current_schema() and tablename = 'pedidos';
insert into casos (caso, resultado) select 'Índice por estado', case when count(*) = 0 then 'quitado' else 'sigue ahí' end from pg_indexes where schemaname = current_schema() and tablename = 'pedidos' and indexdef like '%(estado%';
insert into casos (caso, resultado) select 'Pedidos, sin tocar', count(*)::text from pedidos;
do $$
begin
  insert into clientes values (501, 'CLIENTE7@tienda.EXAMPLE');
  insert into casos (caso, resultado) values ('El mismo correo en mayúsculas', 'entra');
exception when unique_violation then
  insert into casos (caso, resultado) values ('El mismo correo en mayúsculas', 'rechazado');
end $$;
select caso, resultado from casos order by orden;
