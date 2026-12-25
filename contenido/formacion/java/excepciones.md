Una excepción corta el camino normal y sube por las llamadas hasta que alguien la atiende.

```java
try {
    int x = 1 / 0;
    System.out.print("no llego");
} catch (ArithmeticException e) {
    System.out.print("A");
} finally {
    System.out.print("B");           // siempre
}
// AB
```

## La familia

`Throwable` es la raíz. De ella salen:

- `Error`: la máquina virtual está mal. No se atrapa.
- `Exception`: algo falló y quizá se puede arreglar. El compilador **obliga** a atraparla o declararla (*checked*). Ejemplo: `IOException`.
- `RuntimeException`: un fallo de programación (*unchecked*). No obliga a nada. Ejemplo: `NullPointerException`.

## Las reglas del juego

- `throw` **lanza**; `throws`, en la firma, **avisa** de que puede ocurrir.
- Los `catch` van de lo **específico a lo general**. Al revés no compila.
- `catch (IOException | SQLException e)` atiende dos con el mismo código.
- Si `finally` lanza otra excepción, **tapa** la primera. No pongas ahí nada que pueda fallar.

```java
class PedidoInvalido extends Exception {
    PedidoInvalido(String motivo, Throwable causa) { super(motivo, causa); }
}
```

Pasar la **causa** encadena las dos: sin ella pierdes el rastro del fallo original.

**Qué cedes:** las *checked* obligan a pensar en el fallo, pero llenan de `throws` todas las firmas. Y un `catch` vacío es peor que no tenerlo: el error existió y nadie lo sabrá.
