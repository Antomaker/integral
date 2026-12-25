Con la clase de antes se puede escribir esto:

```java
Cuenta c = new Cuenta("¿quién?");
```

¿Es cliente? ¿Es visitante? No es nada, y encima `puedePagar()` le dice que sí. Una cuenta a secas **no existe** en la tienda. Se dice con `abstract`:

```java
abstract class Cuenta {
    private final String nombre;

    Cuenta(String nombre) {
        this.nombre = nombre;
    }

    abstract boolean aceptaPago(BigDecimal total);
}
```

Dos cambios:

- **La clase es abstracta**: ya no se puede hacer `new Cuenta(…)`. El compilador contesta `Cuenta is abstract; cannot be instantiated`.
- **El método es abstracto**: no tiene llaves. Es un hueco que cada hija está obligada a rellenar, como en una interfaz.

Antes, quien olvidaba contestar heredaba un «sí». Ahora no compila. En seguridad, esa diferencia lo es todo.

## La regla común, una sola vez

Lo mejor es combinar las dos cosas: un método terminado que usa el hueco.

```java
    final boolean puedePagar(BigDecimal total) {
        return total.signum() > 0 && aceptaPago(total);
    }
```

Lo que vale para todas (un total de cero no se paga) está en la madre. Cada hija contesta solo su parte:

```java
class Cliente extends Cuenta {
    …
    @Override
    boolean aceptaPago(BigDecimal total) {
        return total.compareTo(new BigDecimal("1000")) <= 0;
    }
}
```

Quien usa la cuenta llama siempre a `puedePagar`. Así la regla común no se puede olvidar, porque no hay otra entrada.

`final` en un método significa que **ninguna hija puede sobrescribirlo**. Sin esa palabra, una hija podría cambiar `puedePagar` entero y saltarse la regla.

{{paso 2}}

## ¿Interfaz o clase abstracta?

| Interfaz | Clase abstracta |
|---|---|
| Dice qué se puede pedir | Además trae datos y código comunes |
| Una clase firma varias | Solo se hereda de una |
| Vale para cosas que no se parecen | Para una familia de verdad |

Empieza por la interfaz. Pasa a la clase abstracta cuando haya **datos o reglas que repetir**.

## Lo que cedes

Para saber qué hace `puedePagar` en un `Cliente` hay que leer dos clases, saltando de una a otra. Con una madre y un hueco se sigue bien. Con tres niveles de herencia, no.
