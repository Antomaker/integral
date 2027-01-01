Un índice es una copia ordenada de una o varias columnas, con la dirección de cada fila. Sin él, la base recorre la tabla entera. La etapa «Encontrar sin recorrer» de la tienda lo explica desde cero; aquí va **cómo elegirlo**.

## Parte de la consulta

```sql
create index pedidos_cliente_fecha on pedidos (cliente_id, fecha desc);

select id, total from pedidos
where cliente_id = 1
order by fecha desc
limit 10;
```

Primero las columnas que comparas con `=`; después, la que ordena. Medido con un millón de pedidos, buscar los de un cliente pasó de 50 ms a 0,2. Y el índice ya viene en orden: no hay que ordenar nada.

Ese índice también sirve para buscar solo por `cliente_id`. Solo por `fecha`, mal: es la segunda columna.

## Solo una parte de las filas

```sql
create index pedidos_pendientes on pedidos (fecha) where estado = 'pendiente';
```

Un índice **parcial**. Con un 1 % de pendientes ocupaba 240 kB, frente a los 21 MB del completo. Solo lo usan las consultas que llevan esa misma condición.

## Que no haya que ir a la tabla

```sql
create index pedidos_cliente_total on pedidos (cliente_id) include (total);
```

`include` guarda `total` junto a la clave. `select sum(total) … where cliente_id = 42` se responde solo con el índice.

## Por qué no lo usa

- **Envuelves la columna.** `where date_trunc('day', fecha) = …` no puede usar el índice de `fecha`. Escríbelo como un rango: `fecha >= … and fecha < …`.
- **Buscas por el final.** `like '%99'` no sabe por dónde empezar.
- **Casi todo cumple la condición.** Recorrer la tabla sale más barato.
- **La tabla es pequeña.** Con cien filas da igual.

**Una ausencia que sorprende:** `references` no crea índice en la columna que apunta. Si buscas pedidos por cliente, lo pones tú.

**Qué cedes:** cada índice ocupa disco y frena cada escritura. Uno que nadie usa solo cuesta.
