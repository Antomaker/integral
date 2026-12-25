Ya conoces todas las piezas. Falta lo más difícil al principio: **mirar un encargo y saber qué escribir**. Vamos a resolver uno completo. El tuyo será distinto, pero se piensa igual.

## El encargo

> Un `Envio` tiene un destino y un coste. El destino no puede estar en blanco y el coste no puede ser negativo. `conRecargo(porcentaje)` devuelve otro envío más caro, con dos decimales.

## Paso 1. Subraya los datos

*Destino* y *coste*. Cada dato es un **campo**, y hay que elegirle tipo: texto → `String`; dinero → `BigDecimal`. Nadie pide cambiarlos, así que `private final`.

```java
public class Envio {
    private final String destino;
    private final BigDecimal coste;
}
```

## Paso 2. Recíbelos al nacer

```java
public Envio(String destino, BigDecimal coste) {
    this.destino = destino;
    this.coste = coste;
}
```

Ya funciona. Todavía acepta cualquier cosa.

## Paso 3. Convierte cada «no puede» en un `if`

Da la vuelta a la frase: la condición describe **el caso malo**.

| El encargo dice | El caso malo es | En Java |
|---|---|---|
| no puede estar en blanco | falta o está en blanco | `destino == null \|\| destino.isBlank()` |
| no puede ser negativo | menor que cero | `coste.signum() < 0` |

- `||` significa «o». Se mira primero `null` porque llamar a un método de `null` falla.
- `isBlank()` es cierto con `""` y también con `"   "`.
- ¿Y el cero? El encargo solo prohíbe los negativos, así que cero vale: `< 0`, no `<= 0`.

Van **antes** de guardar:

```java
public Envio(String destino, BigDecimal coste) {
    if (destino == null || destino.isBlank()) {
        throw new IllegalArgumentException("El envío necesita un destino");
    }
    if (coste.signum() < 0) {
        throw new IllegalArgumentException("El coste no puede ser negativo");
    }
    this.destino = destino;
    this.coste = coste;
}
```

## Paso 4. Haz la cuenta a mano antes de programarla

Un recargo del 10 % sobre 8,00: te quedas con el 110 %. Es decir, `8,00 × 110 ÷ 100 = 8,80`.

Ahora cada signo se convierte en un método:

```java
public Envio conRecargo(int porcentaje) {
    BigDecimal nuevo = coste
            .multiply(BigDecimal.valueOf(100 + porcentaje))
            .divide(BigDecimal.valueOf(100))
            .setScale(2, RoundingMode.HALF_UP);
    return new Envio(destino, nuevo);
}
```

«Devuelve otro» es `return new …`. El original ni se toca.

## Paso 5. Compruébalo con casos

Uno normal, uno en el límite y uno malo: coste `8.00`, coste `0` y coste `-1`. Si sabes qué debe pasar en los tres, sabes si tu clase está bien. Es lo mismo que hará el taller con la tuya.

Para el reto, vuelve a estos cinco pasos con *nombre* y *precio*. Si te atascas, allí tienes pistas.
