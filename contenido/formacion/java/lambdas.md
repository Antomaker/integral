Una lambda es una función sin nombre que puedes pasar como si fuera un dato.

```java
Function<Integer, Integer> doble = x -> x * 2;
System.out.println(doble.apply(5));      // 10
```

Antes de la flecha, lo que recibe; después, lo que devuelve.

## Detrás siempre hay una interfaz

Una lambda solo cabe donde se espera una **interfaz funcional**: la que tiene **un único método abstracto**. Las más usadas ya existen:

| Interfaz | Recibe | Devuelve |
|---|---|---|
| `Predicate<T>` | un T | `boolean` |
| `Function<T, R>` | un T | un R |
| `Consumer<T>` | un T | nada |
| `Supplier<T>` | nada | un T |
| `BinaryOperator<T>` | dos T | un T |
| `Runnable` | nada | nada |

```java
Predicate<String> larga = s -> s.length() > 4;
BinaryOperator<Integer> suma = (a, b) -> a + b;
```

## Referencias a método

Si la lambda solo llama a un método que ya existe, se abrevia con `::`.

```java
List.of("taza", "plato").forEach(System.out::println);   // igual que s -> System.out.println(s)
```

## Una limitación

Una lambda puede usar variables de fuera solo si **no cambian** después. Por eso no puedes hacer `contador++` sobre una variable local dentro de ella.

**Qué cedes:** en una línea se lee de maravilla; en diez, no. Si crece, sácala a un método con nombre y pásala con `::`.
