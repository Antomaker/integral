Convierte `Producto` en una entidad que se guarde en la tabla `productos`. Aquí no hay simulación: tu clase se prueba con Hibernate y una base de datos en memoria.

- La tabla se llama `productos`.
- `id` es la clave primaria y la genera la base de datos (`IDENTITY`).
- `nombre` y `precio` son obligatorios. `precio` tiene 10 cifras, 2 de ellas decimales.
- Hibernate puede crear el objeto al leerlo, pero el resto de tu código sigue obligado a pasar por el constructor que valida.
- `cambiarPrecio` rechaza un precio negativo con `IllegalArgumentException`. Si el producto está dentro de una transacción, el cambio llega a la base de datos **sin que llames a nada más**.

Pista: hay algo en los campos `nombre` y `precio` que Hibernate no necesita y que a `cambiarPrecio` le estorba.
