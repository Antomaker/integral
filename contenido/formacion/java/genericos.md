Un genérico es un hueco para un tipo. `List<String>` es una lista que solo admite textos, y quien lo vigila es el compilador.

```java
class Caja<T> {
    private final T contenido;
    Caja(T contenido) { this.contenido = contenido; }
    T abrir() { return contenido; }
}

Caja<String> carta = new Caja<>("hola");
String texto = carta.abrir();        // sin convertir nada a mano
```

La ventaja es esa: el error aparece **al compilar** y no en casa del cliente.

## Poner condiciones

`<T extends Comparable<T>>` significa «cualquier tipo, siempre que se sepa comparar»:

```java
static <T extends Comparable<T>> T mayor(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}
```

## Los comodines

- `List<?>`: una lista de algo que desconozco.
- `List<? extends Number>`: de números o de algún hijo. Sirve para **leer**.
- `List<? super Integer>`: de enteros o de algún padre. Sirve para **escribir**.

La regla se resume en **PECS**: *Producer Extends, Consumer Super*.

## Lo que pasa al ejecutar

Los tipos se **borran** al compilar (*type erasure*). En marcha, `List<String>` y `List<Integer>` son la misma clase, y por eso no puedes preguntar `x instanceof List<String>` a un `Object`.

**Qué cedes:** firmas más difíciles de leer. Empieza con `<T>` y añade comodines solo si el compilador te obliga.
