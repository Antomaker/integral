Un grafo son **puntos y conexiones**: ciudades y carreteras, personas y amistades, módulos y dependencias. Un árbol es un grafo sin círculos y con una raíz.

Dos preguntas antes de empezar:

- **¿Tiene dirección?** Una amistad va en los dos sentidos. «Necesito Java para Spring», en uno.
- **¿Las conexiones pesan?** Kilómetros, minutos, precio. O todas valen igual.

## Cómo se guarda

La lista de vecinos de cada punto:

```java
static Map<String, List<String>> conectar(String[][] pares) {
    Map<String, List<String>> vecinos = new TreeMap<>();
    for (String[] p : pares) {
        vecinos.computeIfAbsent(p[0], k -> new ArrayList<>()).add(p[1]);
        vecinos.computeIfAbsent(p[1], k -> new ArrayList<>()).add(p[0]);
    }
    return vecinos;
}
```

Con dirección, la segunda línea solo crea la lista vacía, sin añadir.

La otra forma es una tabla de sí o no de todos con todos. Con 10.000 puntos son 100.000.000 de casillas, casi todas vacías.

| | Lista de vecinos | Tabla |
|---|---|---|
| Memoria | Puntos + conexiones | Puntos² |
| ¿A y B están unidos? | Mirar los vecinos de A | `O(1)` |

Casi siempre, la lista.

## Una cuadrícula también es un grafo

En un mapa de casillas, los vecinos son las de arriba, abajo y los lados. No hace falta construir nada: se calculan.

**El error de siempre:** olvidar marcar **los visitados**. En un grafo hay círculos, y sin esa marca das vueltas para siempre.

**En la entrevista:** el enunciado rara vez dice «grafo». Dice islas, contagios, cursos con requisitos o cambios de una palabra a otra. Pregúntate qué son los puntos y qué los une.
