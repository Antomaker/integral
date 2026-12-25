**Separa lo común de lo que cambia.** El nombre, su comprobación y lo de los archivados valen para las tres: van en `Cuenta`. Lo único que cada hija contesta es si un pedido le corresponde.

Haz primero `Visitante`, que es la más corta, y prueba.
---
**`puedeVer` es un método terminado que usa un hueco.** Mira `puedePagar` y `aceptaPago` en la lección. El hueco es un método `abstract` que recibe el pedido.

Si en una hija escribes la palabra `archivado`, esa parte no va ahí.
---
**Las palabras que cierran.** En la madre, `abstract sealed` y la lista con `permits`. En cada hija, `final`. Y otro `final` en el método que nadie puede cambiar.

El empleado guarda una copia del conjunto, no el que le prestan.
---
**Casi el código.**

- `public abstract sealed class Cuenta permits Visitante, Cliente, Empleado`
- `public final boolean puedeVer(Pedido pedido) { return !pedido.archivado() && …; }`
- en `Cliente`: `return pedido.cliente() == id;`
- en `saludo`: `case Cliente c -> "Hola, " + c.nombre();`, y para el empleado, un método que diga cuántos permisos tiene.
