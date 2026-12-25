Une `Pedido` con su cliente y con sus líneas. `Cliente` y `Producto` ya son entidades y no hay que tocarlas; de `Producto` puedes usar `precio()`. Se prueba con Hibernate y una base de datos en memoria.

- `Pedido` se guarda en `pedidos` y apunta a su cliente con la columna `cliente_id`.
- `Linea` se guarda en `lineas` y apunta con `pedido_id` y `producto_id`. Además tiene `cantidad` y `precio` (10 cifras, 2 decimales).
- Ninguna de esas columnas admite `null`, y ninguna relación se lee hasta que alguien la pide.
- `agregar` añade una línea con el precio que el producto tiene **en ese momento**. Rechaza una cantidad menor que 1 con `IllegalArgumentException`.
- Al guardar el pedido se guardan sus líneas, sin guardarlas una a una.
- `total()` suma cantidad × precio de todas las líneas.
