A la copia de la tienda le llegan los cambios por la red, en la tabla `cambios`. La red no es perfecta: algunos llegan **dos veces** y otros, **desordenados**.

Cada cambio dice cómo queda un producto, y su `version`: cuanto más alta, más nuevo. De un mismo producto puede haber varias a la vez.

Completa la orden que pasa `cambios` a `copia`:

- Un producto que no está en la copia, se añade.
- Si ya está, se cambia entero, **pero solo si lo que llega es más nuevo**.
- Aplicar dos veces lo mismo deja lo mismo que aplicarlo una.

La orden va dentro de una función, `aplicar()`, que ya está puesta: es la forma de guardar una orden en la base con un nombre. El taller guardará sus propios cambios y la llamará varias veces.
