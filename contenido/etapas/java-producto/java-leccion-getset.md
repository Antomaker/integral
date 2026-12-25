El constructor recibe los datos, pero de momento los acepta todos. Y después, cualquiera puede cambiarlos desde fuera.

## Vigilar la entrada: `if` y `throw`

El constructor es la única entrada, así que ahí se revisa:

```java
public Cuenta(int saldo) {
    if (saldo < 0) {
        throw new IllegalArgumentException("El saldo no puede ser negativo");
    }
    this.saldo = saldo;
}
```

`throw` lanza una **excepción**: el constructor se detiene en esa línea y no hay objeto. `IllegalArgumentException` es la que Java tiene para decir «me has dado un valor que no sirve».

{{paso 3}}

Fíjate en el orden: **primero se comprueba y después se guarda**.

## Cerrar la puerta: `private`

De nada sirve comprobar al entrar si luego alguien escribe `cuenta.saldo = -5`.

```java
public class Cuenta {
    private int saldo;

    public int saldo() {      // leer, sí
        return saldo;
    }
}

cuenta.saldo();        // 100
cuenta.saldo = -5;     // no compila
```

- `private`: solo el código de la propia clase toca ese campo.
- `public`: cualquiera puede usarlo.
- El método que lo lee es el **getter**. Muchas clases lo llaman `getSaldo()`; otras, como los `record`, simplemente `saldo()`. Aquí usaremos la forma corta.

{{paso 4}}

## ¿Y los setters?

Un *setter* cambia un campo: `setSaldo(50)`. Escríbelo solo si ese dato debe cambiar, y que repita la comprobación. Si no hace falta, no lo escribas: lo que no cambia no se puede estropear.

Evita también el setter que ignora en silencio un valor malo. Quien llama cree que se guardó.

## Lo que cedes

Cada regla es código que escribir y probar. A cambio, el resto de la tienda no vuelve a preguntarse si el valor es válido.
