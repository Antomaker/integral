Alguien guardó el pedido de Ana deprisa: del cliente solo anotó el nombre, y de cada producto, también. Con eso no se puede cobrar.

Deja en `pedidos` **un solo documento**, completo:

- `_id`: 1.
- `clienteId`: el `_id` de Ana. Nada de copiar su nombre.
- `lineas`: una lista con un subdocumento por producto, en este orden:
  - **Taza**: 2 unidades a 20.
  - **Plato**: 1 unidad a 12.

Cada línea lleva `producto`, `cantidad` y `precio`. Ana ya está en `clientes`: no la cambies.

El taller leerá el pedido, sumará su total y cambiará el nombre de Ana para ver si el pedido la sigue encontrando.
