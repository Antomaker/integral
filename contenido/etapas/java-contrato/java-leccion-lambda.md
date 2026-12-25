Para un descuento que se usa una vez, una clase entera es mucho papel. Si el contrato tiene **un solo método**, Java te deja escribir solo lo que importa:

```java
Descuento mitad = total -> total.divide(new BigDecimal("2"));

mitad.aplicar(new BigDecimal("50"));    // 25
```

Se llama **lambda**. A la izquierda de la flecha, lo que entra. A la derecha, lo que sale. Sin nombre de clase, sin `public`, sin `return`.

¿Cómo sabe Java que eso es `aplicar`? Porque `Descuento` no tiene otro método. No hay duda posible.

{{paso 4}}

A estos contratos se les llama **interfaces funcionales**, y se suelen marcar:

```java
@FunctionalInterface
interface Descuento {
    BigDecimal aplicar(BigDecimal total);
}
```

La marca no cambia nada al ejecutar. Sirve para que el compilador proteste si alguien añade un segundo método y rompe todas las lambdas.

## Ya las has usado

Cuando escribiste `lineas.merge(producto, cantidad, Integer::sum)`, el tercer dato era una lambda abreviada. `Integer::sum` es lo mismo que `(a, b) -> a + b`: con varios datos de entrada, van entre paréntesis.

## ¿Clase o lambda?

| Usa una clase si… | Usa una lambda si… |
|---|---|
| tiene que validar sus datos | es una línea y se entiende sola |
| se usa en varios sitios | se usa en uno |
| merece un nombre en la conversación | el nombre de la variable basta |

## Lo que cedes

Una lambda no tiene nombre propio. Cuando falla, el error habla de `lambda$main$0`, y eso dice menos que `Cupon`. En cuanto pase de dos o tres líneas, conviértela en clase.
