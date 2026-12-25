Arregla `confirmar`. Recibe el id del cliente y un carrito (id de producto → cantidad), descuenta las existencias, guarda el pedido y devuelve su id. Aquí corre **Spring de verdad**, con sus repositorios y sus transacciones sobre una base en memoria.

El código compila, pero no cumple lo que se le pide:

- Un pedido normal se confirma y descuenta sus existencias.
- Si falta **un** producto, lanza `SinExistencias` y la base queda **exactamente como estaba**: ni existencias descontadas ni pedido a medias.
- Aunque otro cliente compre a la vez, las existencias **nunca** bajan de cero.

`Cliente`, `Producto` (con `nombre()` y `existencias()`), `Pedido` y `Linea` ya están hechas. Puedes cambiar todo lo que ves en el editor, pero no los nombres.
