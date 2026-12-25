**Dibuja la regla como una línea** y marca dónde cambia el resultado. Hay dos fronteras: el 0 y el 50.
---
**Los dos lados de cada frontera.** ¿Cuál es el total más grande que todavía paga? ¿Y el primero que ya no?

El mensaje del taller dice qué fallo no has descubierto. Pregúntate con qué número se notaría.
---
**Para probar que se niega**, la llamada va dentro de una función: `assertThatThrownBy(() -> …)`.

**Para los precios**, `isEqualByComparingTo("5")`, para que 5 y 5.00 sean lo mismo.
---
**Casi el código.** Cinco pruebas más, con estos totales:

- `"49.99"` → `"5"`
- `"50"` → `"0"`
- `"500"` → `"0"`
- `"0"` → `"5"`
- `"-1"` → `.isInstanceOf(IllegalArgumentException.class)`
