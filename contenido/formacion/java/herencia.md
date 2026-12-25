Heredar es decir «un Coche **es un** Vehículo»: la hija recibe lo que tiene la madre y añade lo suyo.

```java
class Vehiculo {
    private final String matricula;
    Vehiculo(String matricula) { this.matricula = matricula; }
    String matricula() { return matricula; }
}

class Coche extends Vehiculo {
    private final int puertas;
    Coche(String matricula, int puertas) {
        super(matricula);       // primero se construye la madre
        this.puertas = puertas;
    }
}
```

- `extends` admite **una sola** clase madre. Para cumplir varios contratos están las interfaces.
- Lo `private` de la madre existe dentro de la hija, pero no se puede tocar directamente.
- `instanceof` pregunta si un objeto es de un tipo, y de paso te lo da ya convertido:

```java
Vehiculo v = new Coche("1234ABC", 5);
if (v instanceof Coche c) {
    System.out.println(c.matricula());
}
```

## ¿Es un, o tiene un?

Un Coche **es un** Vehículo: herencia. Un Coche **tiene un** Motor: **composición**, es decir, un atributo. Si la frase «es un» suena rara, no heredes.

**Qué cedes:** la hija queda atada a la madre, y un cambio arriba se nota en todas. Por eso, ante la duda, compón: una pieza que se tiene se cambia por otra; una madre, no.
