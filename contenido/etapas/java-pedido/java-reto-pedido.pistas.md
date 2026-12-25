**Arregla un método cada vez**, en el orden en que están, y prueba tu código después de cada uno.

Empieza por `agregar`. ¿Qué queda en el mapa si pides 1 taza y después 2 más?
---
**`agregar` y `lineas`.**

- `put` pisa la cantidad anterior. Hay un método que suma a lo que hubiera.
- La cantidad se comprueba antes de guardarla.
- `return lineas;` entrega tu propio mapa. Entrega una copia que no se pueda cambiar.
---
**`confirmar` necesita dos recorridos.** El primero solo mira y, si algo falta, lanza `SinExistencias`. El segundo solo descuenta.

Para preguntar cuánto queda de un producto que quizá no esté, `get` da `null`. Usa el método que te deja decir «y si no está, 0».
---
**Casi el código.**

- `lineas.merge(producto, cantidad, Integer::sum);`
- `return Map.copyOf(lineas);`
- Primer recorrido: si `existencias.getOrDefault(linea.getKey(), 0)` es menor que `linea.getValue()`, `throw new SinExistencias(linea.getKey());`
- Segundo recorrido: el que ya tienes, sin cambiar nada.
