Escribe `Cola`, la que aguanta el pico de los pedidos:

- **`meter(pedido)`**: lo apunta al final y devuelve `true`. Si ya hay `maximo` esperando, no lo apunta y devuelve `false`.
  - Si ese pedido **ya está esperando**, no se apunta otra vez y devuelve `true`, también con la cola llena.
- **`sacar(cuantos)`**: quita los primeros, **en orden de llegada**, y los devuelve. Si hay menos, devuelve los que haya.
- **`segundosDeEspera(porSegundo)`**: cuántos segundos hacen falta para vaciarla a ese ritmo, redondeando **hacia arriba**. Vacía, 0.
