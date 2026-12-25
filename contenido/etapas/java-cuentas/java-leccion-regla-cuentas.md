Otro encargo completo, con los mismos ingredientes que el tuyo.

## El encargo

> Un museo tiene tres entradas. La **general** abre las salas permanentes. El **abono** abre todas. La **invitación** abre solo las salas de su lista. Con ninguna se entra en una sala cerrada. Toda entrada lleva un código, que no puede estar en blanco. No puede haber más tipos de entrada. La taquilla enseña un texto distinto para cada una.

Las salas ya están hechas:

```java
record Sala(String nombre, boolean permanente, boolean cerrada) {}
```

## Paso 1. ¿Qué comparten?

Subraya lo que vale para **todas**: el código, su comprobación y «con ninguna se entra en una sala cerrada». Eso es de la madre. Lo que cambia es qué salas incluye: ese es el hueco.

## Paso 2. La madre

```java
public abstract sealed class Entrada permits General, Abono, Invitacion {
    private final String codigo;

    Entrada(String codigo) {
        if (codigo == null || codigo.isBlank()) {
            throw new IllegalArgumentException("La entrada necesita un código");
        }
        this.codigo = codigo;
    }

    public String codigo() {
        return codigo;
    }

    public final boolean abre(Sala sala) {
        return !sala.cerrada() && incluye(sala);
    }

    abstract boolean incluye(Sala sala);
```

Lee la línea de `sealed` y la de `final` como frases del encargo: «no puede haber más tipos» y «con ninguna se entra».

## Paso 3. Las hijas, una línea cada una

```java
final class General extends Entrada {
    General(String codigo) {
        super(codigo);
    }

    @Override
    boolean incluye(Sala sala) {
        return sala.permanente();
    }
}
```

`Abono` es igual y devuelve `true`. Ninguna menciona las salas cerradas. Si te ves repitiendo esa condición en las tres, es que va en la madre.

## Paso 4. La que tiene una lista

La invitación **tiene** salas, y se queda con una copia:

```java
final class Invitacion extends Entrada {
    private final Set<String> salas;

    Invitacion(String codigo, Set<String> salas) {
        super(codigo);
        this.salas = Set.copyOf(salas);
    }

    int cuantas() {
        return salas.size();
    }

    @Override
    boolean incluye(Sala sala) {
        return salas.contains(sala.nombre());
    }
}
```

## Paso 5. El texto de la taquilla

Va en la madre, como método estático: recibe una entrada y mira cuál es. Sin `default`.

```java
    public static String texto(Entrada entrada) {
        return switch (entrada) {
            case General g -> "Entrada general";
            case Abono a -> "Abono " + a.codigo();
            case Invitacion i -> "Invitación a " + i.cuantas() + " salas";
        };
    }
}
```

## Paso 6. Los casos que lo rompen

- Una sala cerrada, con **cada** tipo de entrada. Es el caso que se olvida al probar solo una.
- Una invitación cuya lista cambia después de crearla.
- Alguien que intenta heredar de `Entrada`: no tiene que compilar.
