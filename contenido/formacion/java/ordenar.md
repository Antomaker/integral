Java no sabe si una persona va antes que otra. Se lo dices de dos formas.

## Comparable: el orden natural, dentro de la clase

```java
record Persona(String nombre, int edad) implements Comparable<Persona> {
    @Override public int compareTo(Persona otra) {
        return Integer.compare(edad, otra.edad);
    }
}
```

`compareTo` devuelve **negativo** si voy antes, **cero** si empatamos y **positivo** si voy después. Es lo que necesitan `Collections.sort(lista)`, que ordena la lista que le das, y `TreeSet`, que mantiene su contenido en orden.

## Comparator: otro orden, desde fuera

```java
List<Persona> gente = new ArrayList<>(List.of(
    new Persona("Luis", 30), new Persona("Ana", 30), new Persona("Eva", 25)));

gente.sort(Comparator.comparing(Persona::edad).thenComparing(Persona::nombre));
// Eva 25, Ana 30, Luis 30
```

`comparing` recibe **de dónde sacar el dato**. `thenComparing` solo entra en caso de empate. Con `.reversed()` se le da la vuelta.

## Cuál usar

Un solo orden evidente: `Comparable`. Varios órdenes, o una clase que no puedes tocar: `Comparator`.

**La trampa:** comparar con una resta (`edad - otra.edad`) falla con números muy grandes, porque se desborda y cambia de signo. Usa `Integer.compare`.

**Qué cedes:** un `TreeSet` considera iguales a dos elementos que empatan. Con el `compareTo` de arriba, Ana y Luis serían «la misma» y uno se perdería.
