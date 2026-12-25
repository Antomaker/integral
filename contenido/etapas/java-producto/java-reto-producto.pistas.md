**Empieza por lo que ya está hecho.** Los campos, el constructor y los métodos que leen no hay que tocarlos. Faltan dos cosas: las comprobaciones y `conDescuento`.

Haz primero las comprobaciones y pulsa «Probar mi código»: verás cuáles pasan ya.
---
**Las reglas.** Escribe el caso malo de cada una, al principio del constructor:

- el nombre falta o está en blanco;
- el precio es menor que cero. Cero sí vale.

Las dos tienen la misma forma:

```java
if (/* caso malo */) {
    throw new IllegalArgumentException("…");
}
```
---
**La cuenta.** Con un 15 % de descuento te quedas con el 85 %, que es `100 - porcentaje`.

A mano: `19,90 × 85 ÷ 100 = 16,915`, que con dos decimales es `16,92`.
---
**Casi el código.** Encadena sobre `precio`:

1. `.multiply(BigDecimal.valueOf(100 - porcentaje))`
2. `.divide(BigDecimal.valueOf(100))`
3. `.setScale(2, RoundingMode.HALF_UP)`

Guarda el resultado en una variable y devuelve un producto nuevo con el mismo nombre y ese precio. Ahora mismo el método hace `return this;`, y eso devuelve el original.
