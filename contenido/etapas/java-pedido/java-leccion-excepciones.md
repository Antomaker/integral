Ya has lanzado una excepción en el constructor de `Producto`. Ahora interesa qué pasa **después**.

`throw` corta el método en esa línea. La excepción sube a quien lo llamó, y de ahí a quien llamó a ese, hasta que alguien la atrapa. Si nadie lo hace, el programa termina con el error.

```java
try {
    cuenta.sacar(50);
    System.out.println("Dinero entregado");
} catch (SaldoInsuficiente e) {
    System.out.println("No se pudo: " + e.getMessage());
}
```

Si `sacar` lanza, la línea «Dinero entregado» **no se ejecuta**: se salta directamente al `catch`.

## Tu propia excepción

`IllegalArgumentException` dice «me has dado un valor absurdo». Que no quede saldo es otra cosa: la petición era razonable y ahora mismo no se puede. Merece un nombre propio, para poder atraparla sin confundirla:

```java
class SaldoInsuficiente extends RuntimeException {
    SaldoInsuficiente(String persona) {
        super("No le alcanza a " + persona);
    }
}
```

- `extends RuntimeException` significa «es un tipo de excepción».
- `super(…)` le pasa el mensaje, que luego se lee con `getMessage()`.

Se lanza como las demás: `throw new SaldoInsuficiente("Ana");`.

Un buen mensaje dice **qué** falló. «Error» no ayuda a nadie.

## El `catch` vacío

```java
try {
    cuenta.sacar(50);
} catch (SaldoInsuficiente e) {
}
System.out.println("Dinero entregado");
```

El fallo existe y lo has borrado. El programa sigue como si todo hubiera ido bien. Atrapa una excepción solo si sabes qué hacer con ella; si no, déjala subir.

## Lo que cedes

Las que extienden `RuntimeException` no obligan a nadie a tratarlas: el compilador no avisa. Las que extienden `Exception` sí obligan, y llenan el código de `try` o `throws`. Para reglas de negocio se suele preferir lo primero, y documentarlo.
