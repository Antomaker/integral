Todas las cuentas tienen un nombre. Copiar ese campo en cada clase es pedir que un día una lo valide y otra no. Se escribe una vez, en una clase **madre**:

```java
class Cuenta {
    private final String nombre;

    Cuenta(String nombre) {
        this.nombre = nombre;
    }

    String nombre() {
        return nombre;
    }

    boolean puedePagar() {
        return true;
    }
}
```

Y las demás la **heredan** con `extends`. Ya lo usaste para crear tu propia excepción:

```java
class Cliente extends Cuenta {
    private final long id;

    Cliente(String nombre, long id) {
        super(nombre);
        this.id = id;
    }

    long id() {
        return id;
    }
}
```

`Cliente` no escribe `nombre()` y lo tiene: `new Cliente("Ana", 7).nombre()` devuelve `Ana`.

`super(nombre)` llama al constructor de la madre. Cada una prepara lo suyo: la madre, el nombre; la hija, el número.

{{paso 1}}

## Cambiar la respuesta

Una hija puede contestar de otra forma. Se llama **sobrescribir**:

```java
class Visitante extends Cuenta {
    Visitante() {
        super("visitante");
    }

    @Override
    boolean puedePagar() {
        return false;
    }
}
```

Con `Cuenta c = new Visitante()`, `c.puedePagar()` da `false`. Es el polimorfismo que ya conoces: manda el objeto, no el tipo de la variable.

## Qué ve la hija

| La madre lo declara… | ¿Lo ve la hija? |
|---|---|
| `private` | No. Lo tiene dentro, pero solo llega con los métodos de la madre |
| sin nada | Sí, si está en el mismo paquete |
| `protected` | Sí, aunque esté en otro paquete |
| `public` | Sí, y todo el mundo |

Deja los campos en `private` también aquí. Si la hija pudiera cambiarlos, la madre ya no podría prometer nada.

## Lo que cedes

Una clase solo puede tener **una** madre, y queda atada a ella: lo que cambies arriba cambia en todas las de abajo, también en las que no estabas mirando. Con un contrato (`implements`) no pasa, porque no heredas código.
