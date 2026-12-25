**Empieza por `Porcentaje`**, que no depende de la caja. Tiene un dato, una regla en el constructor y un método del contrato.

Después borra los `if` de `cobrar`. ¿Qué tiene que saber la caja de un descuento? Solo que tiene `aplicar`.
---
**`Porcentaje`.** La cuenta es la misma que `conDescuento` en tu `Producto`: multiplicar por lo que queda, dividir entre 100 y redondear.

**`Caja`.** Guarda la lista en el constructor. Una copia, no la que te prestan.
---
**`cobrar` es un bucle con memoria.** Una variable empieza valiendo el total, y cada descuento la cambia. Si usas `total` dentro del bucle en vez de esa variable, solo contará el último.
---
**Casi el código.**

- `class Porcentaje implements Descuento { … @Override public BigDecimal aplicar(BigDecimal total) { … } }`
- `this.descuentos = List.copyOf(descuentos);`
- en el bucle: `aPagar = descuento.aplicar(aPagar);`
- y al final, el mayor entre `aPagar` y cero, con `max`.
