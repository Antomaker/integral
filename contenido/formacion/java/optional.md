`Optional<T>` es una caja que puede estar vacía. Dice en la firma lo que `null` calla: «puede que no haya».

```java
static Optional<String> buscar(Map<String, String> clientes, String id) {
    return Optional.ofNullable(clientes.get(id));
}

String nombre = buscar(Map.of("1", "Ana"), "2").orElse("N/A");
System.out.println(nombre);          // N/A
```

Quien llama ya no puede olvidarse del caso vacío: para llegar al valor tiene que decidir qué hace si no está.

## Formas de abrirla

- `orElse(valor)`: un valor por defecto.
- `orElseThrow(…)`: si no está, es un error, y lo dices.
- `ifPresent(x -> …)`: solo si hay algo.
- `map(…)`: transforma lo de dentro, si lo hay.

## Lo que no debes hacer

`opt.get()` a secas falla si está vacío: es volver al problema del `null` con más letras. Y no lo uses para atributos ni para parámetros; está pensado para **lo que devuelve** un método.

**Qué cedes:** un objeto más y algo de ceremonia. En una lista no hace falta: si no hay resultados, devuelve la lista vacía.
