A la tienda llega gente muy distinta: quien solo mira, quien compra y quien trabaja en ella. El código lo resuelve así:

```java
boolean puedeVer(String tipo, long quien, Pedido pedido) {
    if (tipo.equals("visitante")) {
        return false;
    }
    if (tipo.equals("cliente")) {
        return pedido.cliente() == quien;
    }
    return true;
}
```

Busca el fallo antes de seguir leyendo.

¿Qué pasa si alguien escribe `"Cliente"`, con mayúscula? No es visitante, no es cliente… y la última línea le deja ver **todos los pedidos**. El texto admite cualquier cosa, y lo que no se reconoce entra.

El problema no es la mayúscula. Es que Java no sabe cuántos tipos de cuenta hay, así que no puede avisarte cuando falta uno.

## A dónde vas

1. **Heredar**: escribir una vez lo que todas las cuentas comparten.
2. **Dejar un hueco**: lo que cada una tiene que contestar por su cuenta.
3. **Cerrar la familia**: que nadie añada un tipo por fuera.
4. **No heredar**: cuándo es mejor tener que ser.
5. **De la regla al código**: un encargo parecido, resuelto.

Al final escribirás las cuentas de la tienda, y la pregunta «¿puede ver este pedido?» tendrá una sola puerta.
