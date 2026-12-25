La API hará dos consultas miles de veces al día, y hoy las dos recorren la tabla entera:

```sql
-- Los 10 últimos pedidos de un cliente
select * from pedidos where cliente_id = 42 order by creado desc limit 10;

-- Un cliente por su correo, escrito como sea
select * from clientes where lower(correo) = 'cliente7@tienda.example';
```

- Consigue que las dos vayan **directas**: sin recorrer la tabla, sin leer filas de más y sin ordenar.
- Dos clientes no pueden tener el mismo correo, aunque cambien las mayúsculas.
- Quita el índice `pedidos_estado`: nadie busca por estado.
- En `pedidos` solo deben quedar el de la clave primaria y **uno** tuyo.

El taller mirará el plan de cada consulta, no su resultado.
