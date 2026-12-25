Encapsular es que nadie pueda dejar tu objeto en un estado imposible. El atributo se declara `private` y se llega a él por métodos que vigilan.

```java
class Cuenta {
    private double saldo;
    private boolean activa = true;

    public double getSaldo() { return saldo; }
    public boolean isActiva() { return activa; }

    public void setSaldo(double saldo) {
        if (saldo < 0) {
            throw new IllegalArgumentException("El saldo no puede ser negativo");
        }
        this.saldo = saldo;
    }
}
```

- `private`: solo lo ve **la propia clase**. `public`, cualquiera.
- Un **getter** devuelve el valor. Un **setter** lo cambia, y es el sitio de la regla: lanza una excepción o ignora el cambio si el valor no vale.
- La convención JavaBeans nombra `getSaldo()`, `setSaldo(…)` y, si es booleano, `isActiva()`.

## No pongas setters por costumbre

Un setter que acepta cualquier cosa es un atributo público con más letras. Si un dato no debe cambiar, no le pongas setter. Y mejor que `setSaldo` es un método que diga lo que pasa: `retirar(importe)`.

**Qué cedes:** más código que escribir. A cambio, cuando un valor sale mal, solo hay un sitio donde buscar.
