**Hay tres columnas que terminan en `_id`**, y cada una apunta a una tabla distinta. Empieza por ahí: es la mitad del reto.

Después, piensa en qué identifica a una línea. `lineas` todavía no tiene clave primaria.
---
**Lee «siempre» y «obligatorio» con cuidado.** `references` y `check` dejan pasar un `null`. ¿Qué columnas necesitan `not null`?

Las dos de la clave primaria, no: ya lo llevan incluido.
---
**Qué pasa al borrar** se decide en cada columna por separado:

- la línea es una parte del pedido: `on delete cascade`;
- la línea solo menciona el producto: no se pone nada, y la base se niega a borrarlo.
---
**Casi el código.** Estas son las formas que faltan:

- en `pedidos`: `cliente_id int not null references clientes (id)`
- en `lineas`, cada `_id`: `int references tabla (id)`, y uno de los dos con algo más detrás
- `cantidad` y `precio`: `tipo not null check (condición)`
- y una última línea: `primary key (…, …)`. Acuérdate de la coma de la línea anterior.
