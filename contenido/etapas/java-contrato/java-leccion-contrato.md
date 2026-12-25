Un enchufe de pared no sabe si le vas a conectar una lámpara o una nevera. Solo exige una forma. Eso es una **interfaz**: un contrato con los métodos que alguien se compromete a tener.

```java
interface Descuento {
    BigDecimal aplicar(BigDecimal total);
}
```

Fíjate en lo que falta: no hay llaves ni código. Dice **qué**, no **cómo**.

Una clase firma el contrato con `implements` y escribe el cómo:

```java
class Cupon implements Descuento {
    private final BigDecimal euros;

    Cupon(BigDecimal euros) {
        this.euros = euros;
    }

    @Override
    public BigDecimal aplicar(BigDecimal total) {
        return total.subtract(euros);
    }
}
```

- `public` es obligatorio: los métodos de una interfaz son públicos aunque no lo ponga.
- `@Override` le dice al compilador «esto viene del contrato». Si te equivocas al escribir el nombre, te avisa.

{{paso 1}}

## El compilador lo exige

Si la clase firma y le falta un método, **no compila**:

```
Cupon is not abstract and does not override abstract method aplicar(BigDecimal) in Descuento
```

Es una buena noticia: el fallo aparece en tu mesa y no en la caja.

Una clase puede firmar varios contratos: `class Cupon implements Descuento, Imprimible`.

## Lo que cedes

Un contrato publicado pesa. El día que le añades un método, **todas** las clases que lo firmaron dejan de compilar. Puedes darle un cuerpo por defecto con la palabra `default`, pero no siempre hay uno que sirva para todas. Por eso los buenos contratos son pequeños.
