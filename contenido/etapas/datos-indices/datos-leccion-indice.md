Buscas «transacción» en un libro de 600 páginas. No lo lees entero: vas al índice del final, que está **en orden alfabético**, y te dice la página.

En una base de datos es igual:

```sql
create index pedidos_cliente on pedidos (cliente_id);
```

- `pedidos_cliente` es el nombre. Lo eliges tú; ayuda que diga tabla y columna.
- `pedidos (cliente_id)` es la tabla y lo que se ordena.

La base guarda aparte los `cliente_id` ordenados, cada uno con la dirección de su fila. Los organiza en forma de árbol: en cada nivel descarta casi todo. Para un millón de filas bastan unos pocos saltos.

{{paso 2}}

La consulta **no cambia**. La base ve que hay un índice que le sirve y lo usa. La misma búsqueda, en el mismo equipo: de 41 milisegundos a 0,4.

Para quitarlo:

```sql
drop index pedidos_cliente;
```

Los datos no se tocan. Solo se pierde el atajo.

## Los que ya tenías

`primary key` y `unique` **crean un índice** sin que lo pidas. Lo necesitan: para saber si un valor ya existe hay que buscarlo, y en cada alta.

En cambio, una clave foránea **no** crea índice en PostgreSQL. `pedidos.cliente_id references clientes` comprueba que el cliente existe, pero buscar los pedidos de un cliente sigue recorriendo la tabla. Es el índice que más se olvida.

## Lo que cedes

Es una copia ordenada de parte de tus datos. Ocupa sitio y hay que mantenerla al día. Cuánto, lo verás dentro de dos lecciones.
