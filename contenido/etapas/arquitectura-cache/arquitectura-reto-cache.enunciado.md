Escribe `CatalogoConCache`: un `Catalogo` que recuerda lo que ya ha leído de otro.

- **`leer`**: si hay una copia que no ha caducado, la devuelve sin molestar al catálogo. Si no, lo lee, guarda la copia y lo devuelve.
- Una copia guardada en el momento `t` vale mientras el reloj sea **menor** que `t + ttl`.
- **`cambiarPrecio`**: cambia el precio en el catálogo y olvida la copia de **ese** producto. Las demás siguen.
- Si veinte hilos piden a la vez un producto sin copia, el catálogo se lee **una** sola vez.

Usa el `reloj` que recibes, no el del ordenador. No cambies `Producto`, `Catalogo` ni `Reloj`.
