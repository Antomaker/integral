La misma orden, distinta respuesta según quién la recibe.

```java
class Animal { String sonido() { return "..."; } }
class Perro extends Animal { @Override String sonido() { return "guau"; } }
class Gato extends Animal { @Override String sonido() { return "miau"; } }

for (Animal a : List.of(new Perro(), new Gato())) {
    System.out.println(a.sonido());     // guau, miau
}
```

El bucle no sabe qué animales hay, ni le importa. Java decide **al ejecutar**, mirando el objeto real y no el tipo de la variable. Se llama **despacho dinámico**.

## Dos palabras que se confunden

| | Sobreescribir (*override*) | Sobrecargar (*overload*) |
|---|---|---|
| Dónde | En la clase hija | En la misma clase |
| Parámetros | Los mismos | Distintos |
| Quién decide | El objeto, al ejecutar | El compilador |

Escribe siempre `@Override`. Si te equivocas en el nombre o en un parámetro, el compilador avisa; sin él, habrías creado un método nuevo que nadie llama.

## Por qué importa

Sin polimorfismo habría un `if` por animal, y cada animal nuevo obligaría a abrir ese código. Con él, añades una clase y el bucle no cambia.

**Qué cedes:** al leer `a.sonido()` ya no sabes qué línea se ejecuta. Hay que buscar las clases hijas.
