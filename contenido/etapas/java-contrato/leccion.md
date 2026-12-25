La tienda va a publicar su API: otros programas van a depender de la tuya. Antes de eso hay que resolver algo que ya te está pasando dentro.

Así cobra la caja hoy:

```java
public BigDecimal cobrar(BigDecimal total, String descuento) {
    if (descuento.equals("rebajas")) {
        return total.multiply(new BigDecimal("0.80"));
    } else if (descuento.equals("cupon")) {
        return total.subtract(new BigDecimal("5"));
    }
    return total;
}
```

Funciona. La semana que viene llega «Black Friday». Después, «socios». Cada idea de marketing abre esta clase, y cada vez que la abres puedes romper lo que ya cobraba bien.

El problema no son los `if`. Es que la caja **conoce todos los descuentos por su nombre**, cuando solo necesita saber una cosa: que cada uno recibe un total y devuelve otro.

## A dónde vas

Al final reescribirás `Caja` para que acepte descuentos que todavía no existen.

1. **El contrato**: decir qué hace algo sin decir cómo.
2. **Llamar al contrato**: un solo código para piezas distintas.
3. **Recibir, no crear**: quién decide qué pieza se usa.
4. **Una pieza en una línea**: las lambdas.
5. **De la regla al código**: un encargo parecido, resuelto.

Spring entero está construido sobre esta idea. La usarás en la siguiente etapa de Spring sin darte cuenta.
