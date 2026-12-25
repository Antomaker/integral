**`meter` tiene tres casos**, y el orden en que los miras cambia el resultado. Piensa en la cola llena y en un cliente que reintenta un pedido que ya está dentro.
---
**`ArrayDeque`** guarda el orden: `addLast` para meter y `pollFirst` para sacar al primero.
---
**`sacar` repite mientras se cumplan dos cosas**: que falten por sacar y que quede alguien. Si solo miras una, acabarás con `null` en la lista.

**Para redondear hacia arriba**, `7 / 3` da 2. Suma antes `3 - 1`.
---
**Casi el código.**

- `if (espera.contains(pedido)) { return true; }` y, después, el de la cola llena
- `while (salen.size() < cuantos && !espera.isEmpty()) { salen.add(espera.pollFirst()); }`
- `return (espera.size() + porSegundo - 1) / porSegundo;`
