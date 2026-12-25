**Mira las consultas, no las tablas.** De cada una, apunta qué se compara con `=` y qué se ordena. Con eso ya tienes las columnas.

¿Cuántos índices necesitas en total? Son menos de los que parece.
---
**Los pedidos.** Con un índice solo de `cliente_id`, el taller te dirá que sigue ordenando. Hace falta que, dentro de cada cliente, ya estén por fecha.

**El correo.** La consulta no busca `correo`: busca otra cosa hecha con él.
---
**Casi el código.** Son tres órdenes:

- `drop index …;`
- `create index … on pedidos (la que se iguala, la que se ordena desc);`
- `create unique index … on clientes (…(correo));`
