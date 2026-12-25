**¿Qué tienes que recordar de cada producto?** No basta con el producto: hay que saber hasta cuándo vale. Eso pide un `record` con dos campos.
---
**`leer` tiene dos salidas.** La primera, con la copia, si existe **y** no ha caducado. La segunda, después de leer y guardar. Pregunta la hora una sola vez, al principio.
---
**`cambiarPrecio` son dos líneas**, y el orden importa: primero el catálogo.

**Si falla lo de los veinte hilos**, todos entran a la vez y ninguno ve la copia del otro. Hay una palabra que deja pasar de uno en uno.
---
**Casi el código.**

- `private final Map<Long, Copia> copias = new HashMap<>();`
- `public synchronized Producto leer(Long id)`
- `if (copia != null && ahora < copia.caducaEn())`
- `copias.put(id, new Copia(leido, ahora + ttl));`
