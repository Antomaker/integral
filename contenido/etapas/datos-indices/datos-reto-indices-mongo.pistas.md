**Uno por búsqueda.** Son tres consultas y tres índices. Decide primero cuál necesita dos claves.
---
**La primera** iguala una clave y ordena por otra. Van las dos en el mismo índice, en ese orden.

**La segunda** lleva además una regla. Es el segundo argumento de `createIndex`.

**La tercera** busca dentro de un array, y no necesita nada especial.
---
**Casi el código.**

- `db.productos.createIndex({ la que se iguala: 1, la que se ordena: 1 })`
- `db.productos.createIndex({ … }, { unique: true })`
- `db.productos.createIndex({ … })`
