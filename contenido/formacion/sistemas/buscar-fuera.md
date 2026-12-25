Has partido los pedidos por cliente. Llega soporte: «busca el pedido 8812». No sabes de qué cliente es, así que no sabes en qué trozo está.

En MongoDB, `explain()` lo dice:

| Consulta | Plan | Pregunta a |
|---|---|---|
| Por la clave de partición | `SINGLE_SHARD` | 1 máquina |
| Por otro campo | `SHARD_MERGE` | **todas** |

Con dos máquinas no se nota. Con cien esperas a la más lenta de cien, y ya sabes cómo acaba: está en «Esperar al más lento». Además, cada consulta de ese tipo ocupa a todas, así que añadir máquinas no ayuda.

## Dos clases de índice

- **Local:** cada trozo tiene el índice de lo suyo. Escribir toca un sitio; buscar, todos.
- **Global:** un índice aparte, partido por el campo que buscas. Buscar va a un sitio y luego al dato; escribir toca dos, y el índice puede ir con retraso.

Si se escribe mucho y se busca poco, local. Al revés, global.

A menudo basta con algo más simple: **meter la clave dentro del número**. Si el pedido se llama `C507-8812`, ya dice el cliente.

## En PostgreSQL pasa lo mismo

Se puede partir una tabla dentro de una sola máquina:

```sql
create table pedidos (
  id bigint, cliente int not null, fecha date not null, total int,
  primary key (id, fecha)
) partition by range (fecha);

create table pedidos_2026 partition of pedidos
  for values from ('2026-01-01') to ('2027-01-01');
```

Por `fecha`, el plan lee una sola partición. Por `cliente`, las recorre todas, aunque cada una tenga índice.

Y si quieres que `id` sea único por sí solo:

```
ERROR:  unique constraint on partitioned table must include all partitioning columns
```

Los índices son locales: ninguna partición puede saber si el número está en otra. Por eso la clave primaria lleva las dos columnas.

Si una fila no cae en ninguna partición, también da error. Hay que crear la del año que viene **antes** de Nochevieja.

**Qué cedes:** cada forma nueva de buscar pide otro índice global u otra copia de los datos.

**En la entrevista:** «Partiste por cliente y ahora hay que buscar por correo». «O pregunto a todos, o mantengo una tabla de correo a cliente partida por correo. Depende de cuántas veces se busque».
