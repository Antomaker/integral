Las piezas sueltas que aparecen en cualquier programa.

## Texto: compara con equals

`==` pregunta si son **el mismo objeto**; `equals` pregunta si **dicen lo mismo**. Para textos, siempre `equals`.

```java
String a = new String("hola");
System.out.println(a == "hola");        // false
System.out.println(a.equals("hola"));   // true
System.out.println("Java".substring(1, 3));   // av: entra el 1, no entra el 3
```

Un `String` **no cambia**: cada `+` crea otro. Para pegar miles de trozos, `StringBuilder` modifica el mismo.

## static y final

- `static`: pertenece a **la clase**, no a cada objeto. Se usa sin `new` y el valor lo comparten todos.
- `final` en una variable: se asigna una sola vez. En una clase: nadie puede heredar de ella.

## Otras que verás

```java
enum Color { ROJO, VERDE, AZUL }                 // valores cerrados: mejor que números sueltos

static int sumar(int... nums) {                  // varargs: los que quieras
    int total = 0;
    for (int n : nums) total += n;
    return total;
}

String tipo = edad >= 18 ? "adulto" : "menor";   // ternario
Integer caja = 5;                                // autoboxing: int → Integer
```

`objeto.getClass().getSimpleName()` dice de qué clase es al ejecutar: con un `ArrayList` da `"ArrayList"`.

**Qué cedes:** `static` es cómodo, pero un dato `static` que cambia lo toca todo el programa a la vez, y eso es difícil de probar. Déjalo para constantes y funciones sin memoria.
