Un *stream* es una cinta transportadora: entran datos, pasan por estaciones y al final se recoge algo. Dices **qué** quieres, no cómo recorrerlo.

```java
record Persona(String nombre, String departamento, int sueldo) {}

List<Persona> gente = List.of(
    new Persona("Ana", "ventas", 30), new Persona("Luis", "taller", 20), new Persona("Eva", "ventas", 40));

List<String> nombres = gente.stream()
    .filter(p -> p.sueldo() > 25)      // deja pasar lo que cumple
    .map(Persona::nombre)              // transforma cada uno
    .toList();                         // recoge
System.out.println(nombres);           // [Ana, Eva]
```

## Las estaciones que más usarás

- `filter`: se queda con lo que cumple la condición y descarta el resto.
- `map`: uno entra, uno sale, transformado.
- `flatMap`: uno entra, salen varios o ninguno. Aplana listas de listas.
- `reduce(0, Integer::sum)`: junta todo en un valor, empezando por 0.
- `collect(Collectors.groupingBy(Persona::departamento))`: agrupa, y da un `Map<String, List<Persona>>`.

## Dos reglas

Nada se mueve hasta la operación final (`toList`, `collect`, `reduce`…). Y un stream **se usa una vez**: para repetir, se abre otro.

`parallelStream()` reparte entre núcleos. Solo compensa con muchos datos, trabajo costoso y nada compartido; y midiendo antes y después.

**Qué cedes:** depurar una cadena larga es incómodo, y no puedes salir a mitad con `break`. Un `for` sigue siendo buena idea cuando el paso es complicado.
