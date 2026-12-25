**Primero se quita y después se da.** Si solo das, lo que ya tenían sigue ahí.
---
**Subraya los verbos**: leer es `select`, crear es `insert`, cambiar es `update`. Lo que no se nombra no se da, ni hace falta escribirlo.
---
**Para dar solo unas columnas**, van entre paréntesis detrás del verbo. Sirve con `select` y con `update`.
---
**Casi el código.**

- `revoke all on productos, clientes, pedidos from tienda_web, informes;`
- `grant select, insert on … to …;`
- `grant update (estado) on … to …;`
- `grant select (id, pais) on … to …;`
