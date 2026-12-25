Arregla la clase `Pedido`. Compila y parece que funciona, pero descuadra la tienda de varias formas.

- `agregar(producto, cantidad)` **suma** si el producto ya estaba en el pedido. Una cantidad menor que 1 lanza `IllegalArgumentException`.
- `lineas()` devuelve lo pedido, producto y cantidad, sin que quien lo recibe pueda cambiar el pedido.
- `confirmar(existencias)` descuenta del mapa que recibe lo que se ha pedido.
- Si falta algún producto, `confirmar` lanza `SinExistencias` con el nombre del producto y **deja las existencias como estaban**. Un producto que no aparece en las existencias es un producto que falta.

`SinExistencias` ya está escrita al principio del archivo: solo tienes que lanzarla.
