La madre ya no se puede crear a secas. Pero cualquiera puede inventarse una hija:

```java
class Amigo extends Cuenta {
    Amigo() {
        super("amigo de la casa");
    }

    @Override
    boolean aceptaPago(BigDecimal total) {
        return true;
    }
}
```

No hace falta mala intención. Basta alguien con prisa que quería probar algo, y esa clase se queda ahí con un «sí» a todo.

## Una familia cerrada

`sealed` (sellada) dice quién puede heredar, y nadie más:

```java
abstract sealed class Cuenta permits Cliente, Empresa, Visitante {
    …
}

final class Cliente extends Cuenta { … }
final class Empresa extends Cuenta { … }
final class Visitante extends Cuenta { … }
```

Ahora `Amigo` no compila:

```
class is not allowed to extend sealed class: Cuenta (as it is not listed in its 'permits' clause)
```

Cada hija tiene que decir qué pasa con su propia descendencia. Lo normal es `final`: aquí se acaba.

{{paso 3}}

## El compilador ya sabe contar

Como la lista está cerrada, Java conoce todos los casos. Un `switch` puede mirar de qué tipo es el objeto:

```java
String etiqueta = switch (cuenta) {
    case Cliente c -> "Cliente " + c.id();
    case Empresa e -> "Empresa " + e.nombre();
    case Visitante v -> "Sin cuenta";
};
```

Cada `case` pregunta el tipo y, si acierta, te da el objeto con ese tipo en una variable. Por eso se puede llamar a `c.id()`, que `Cuenta` no tiene. Lo que va tras la flecha es el resultado.

El día que añadas `Proveedor` a la familia, este `switch` **deja de compilar**:

```
the switch expression does not cover all possible input values
```

Es justo lo que le faltaba al código del principio: un aviso en tu mesa, y en cada sitio que hay que revisar.

**No pongas `default`.** Se tragaría el tipo nuevo sin decir nada, y volverías al «lo que no se reconoce, entra».

## Lo que cedes

Cerrar es cerrar también para ti: cada tipo nuevo obliga a tocar la madre y todos los `switch`. Si quieres que otros añadan piezas, como con los descuentos de la caja, lo que buscas es una interfaz abierta.

Y no te protege de un atacante. Ordena **tu** código para que no se cuele un descuido. A quien llega por la red lo paran el filtro y los permisos de la base.
