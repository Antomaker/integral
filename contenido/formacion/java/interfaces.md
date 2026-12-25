Una interfaz es un **contrato**: dice qué sabe hacer un objeto, no cómo.

```java
interface Pago {
    boolean cobrar(double importe);              // abstracto, sin cuerpo

    default String recibo(double importe) {      // con cuerpo, opcional de cambiar
        return "Cobrado: " + importe;
    }

    static Pago deMentira() { return importe -> true; }
}

class Tarjeta implements Pago {
    @Override public boolean cobrar(double importe) { return importe < 1000; }
}
```

- Una clase implementa **tantas como quiera**, separadas por comas. Es la respuesta de Java a la herencia múltiple.
- Una interfaz puede extender varias: `interface A extends B, C`.
- Los campos de una interfaz son siempre `public static final`.
- Si dos interfaces traen el **mismo** `default`, la clase tiene que escribir el suyo: el compilador no elige por ti.

## Para qué sirve de verdad

```java
class Caja {
    private final Pago pago;
    Caja(Pago pago) { this.pago = pago; }
}
```

`Caja` depende del contrato, no de `Tarjeta`. Mañana le das otro medio de pago, o uno de mentira en una prueba, y su código no cambia.

**Qué cedes:** una capa más que leer. Con una sola implementación y sin pruebas que la sustituyan, la interfaz aún no hace falta.
