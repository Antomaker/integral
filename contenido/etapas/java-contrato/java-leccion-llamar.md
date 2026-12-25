Una variable puede ser del tipo del contrato:

```java
Descuento d = new Cupon(new BigDecimal("5"));
d.aplicar(new BigDecimal("50"));    // 45
```

A la izquierda, lo que **prometes usar**. A la derecha, la pieza que hay dentro. Con `d` solo puedes llamar a lo que dice el contrato.

Ya lo hacías sin saberlo: en `List<String> cesta = new ArrayList<>()`, `List` es una interfaz.

## Un solo código, piezas distintas

Como todas firman lo mismo, caben en la misma lista:

```java
List<Descuento> descuentos = List.of(
        new Porcentaje(10),
        new Cupon(new BigDecimal("5")));

BigDecimal total = new BigDecimal("50");
for (Descuento d : descuentos) {
    total = d.aplicar(total);
}
// 50 → 45.00 → 40.00
```

El bucle llama a `aplicar` sin preguntar quién hay detrás. Java mira **el objeto**, no el tipo de la variable, y ejecuta el método de ese objeto. Se llama **polimorfismo**.

{{paso 2}}

Cuando llegue «Black Friday», escribes una clase nueva y la añades a la lista. El bucle **no cambia**.

## El orden cuenta

Un 10 % y después 5 € dejan 50 en 40. Al revés, 5 € y después el 10 %, en 40,50. El bucle no sabe cuál quieres: lo decide quien ordena la lista.

## Lo que cedes

Al leer `d.aplicar(total)` ya no ves qué código se ejecuta: hay que buscar qué pieza llegó. Con dos casos que nunca van a cambiar, un `if` se lee mejor. El contrato compensa cuando las piezas crecen.
