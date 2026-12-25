Java ha quitado mucha ceremonia. Esto es lo que más cambia el día a día.

```java
record Punto(int x, int y) {}                 // datos con equals, hashCode y toString

var lista = new ArrayList<String>();          // var: el tipo sale de la derecha

String json = """
    {"nombre": "Ana"}
    """;                                       // text block: tres comillas y salto de línea

String dia = switch (1) {                     // switch que devuelve un valor
    case 1 -> "lunes";
    default -> "otro";
};
```

- `var` solo vale para variables **locales** con valor inicial. El tipo sigue siendo fijo.
- El `switch` con `->` no se cuela al caso siguiente, así que no hace falta `break`.
- Un `record` no implementa ninguna interfaz por su cuenta; si la necesitas, la declaras.

## Preguntar por el tipo

`if (obj instanceof String s)` comprueba y te deja `s` lista para usar. Con una familia **sellada**, el `switch` lo hace con todos:

```java
sealed interface Figura permits Circulo, Cuadro {}
record Circulo(double radio) implements Figura {}
record Cuadro(double lado) implements Figura {}

static double area(Figura f) {
    return switch (f) {
        case Circulo(double r) -> Math.PI * r * r;
        case Cuadro(double l) -> l * l;
    };
}
```

`sealed` decide **quién** puede ser hijo. Cada hijo es `final`, `sealed` o `non-sealed` (los `record` ya son `final`). Como la lista está cerrada, no hace falta `default`: si mañana añades una figura, **deja de compilar** hasta que la trates.

**Qué cedes:** exige una versión reciente de Java, y `var` abusado esconde de qué tipo es cada cosa.
