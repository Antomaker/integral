Pusiste `private` y crees que nadie toca tus datos. Con una colección no basta:

```java
public class Agenda {
    private final Map<String, Integer> citas = new HashMap<>();

    public Map<String, Integer> citas() {
        return citas;
    }
}

agenda.citas().put("Ana", -3);    // ha cambiado la agenda por dentro
```

Es lo de la carta: devolver `citas` no entrega una copia, sino **el mismo mapa**. Y `final` no ayuda, porque solo impide poner *otro* mapa en el campo. Lo que hay dentro se puede cambiar.

## Entregar una copia

```java
public Map<String, Integer> citas() {
    return Map.copyOf(citas);
}
```

`Map.copyOf` crea una copia que no se puede modificar. Quien intente un `put` recibe una excepción, `UnsupportedOperationException`, y tu mapa ni se entera. Existen también `List.copyOf` y `Set.copyOf`.

## La otra dirección

Cuando te **prestan** un mapa y lo cambias, cambias el de quien te lo dio:

```java
void vaciar(Map<String, Integer> ajeno) {
    ajeno.clear();    // el mapa de quien llamó queda vacío
}
```

A veces es justo lo que se pide: «descuenta de estas existencias». Entonces hay que tener mucho cuidado de no dejarlo a medias.

## Lo que cedes

Copiar cuesta tiempo y memoria, y la copia no se actualiza: si la agenda cambia después, quien la pidió sigue viendo la foto antigua. Para un pedido de pocas líneas es un precio pequeño.
