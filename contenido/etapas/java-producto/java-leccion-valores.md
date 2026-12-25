Un producto del catálogo no debería cambiar mientras alguien lo está comprando. Lo más seguro es que **no cambie nunca**.

## `final`: se asigna una vez

```java
private final int hojas;
```

Se asigna en el constructor y ahí se queda. Si otro método intenta cambiarlo, no compila.

## Cambiar es crear otro

¿Y si necesitas la misma carta con una hoja más? Devuelves **otra**:

```java
public Carta conUnaHojaMas() {
    return new Carta(destinatario, hojas + 1);
}

Carta larga = corta.conUnaHojaMas();   // corta sigue igual
```

`new` llama a tu constructor, así que el objeto nuevo también pasa por tus comprobaciones.

## El dinero no es `double`

`0.1 + 0.2` en `double` da `0.30000000000000004`. Para dinero se usa `BigDecimal`, creado **desde texto**. Es un objeto, así que no admite `+` ni `<`: se opera con métodos.

| Quieres | Escribes |
|---|---|
| Crearlo | `new BigDecimal("19.90")` |
| Pasar un entero | `BigDecimal.valueOf(100)` |
| Saber si es negativo | `precio.signum() < 0` |
| Multiplicar, dividir | `a.multiply(b)`, `a.divide(b)` |
| Dejarlo en 2 decimales | `a.setScale(2, RoundingMode.HALF_UP)` |

`signum()` devuelve −1, 0 o 1 según el signo. Y cada operación **devuelve un número nuevo**: `precio.multiply(dos);` a secas no cambia `precio`.

Al empezar el archivo hacen falta:

```java
import java.math.BigDecimal;
import java.math.RoundingMode;
```

## Cuando solo son datos: `record`

Java puede escribir por ti la clase que solo guarda datos:

```java
public record Carta(String destinatario, int hojas) {
    public Carta {
        if (hojas < 1) {
            throw new IllegalArgumentException("Una carta tiene al menos una hoja");
        }
    }
}
```

Genera el constructor, los métodos `destinatario()` y `hojas()`, `equals`, `hashCode` y `toString`, y sus campos no se reasignan. Cedes flexibilidad: no puede heredar de otra clase ni tener más campos que los de su cabecera.

## Lo que cedes

Cambiar un precio obliga a crear otro objeto. A cambio, nadie te lo cambia por la espalda.
