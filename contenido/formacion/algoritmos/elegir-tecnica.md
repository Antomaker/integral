En la entrevista no te dicen el tema. Las **pistas** están en el enunciado.

| Dice… | Prueba con… |
|---|---|
| Está ordenado | Búsqueda binaria o dos punteros |
| ¿Ya salió? ¿Cuántas veces? | Tabla hash |
| Un tramo seguido | Ventana |
| Anidado, el siguiente mayor | Pila |
| Los k mayores, el más urgente | Montículo |
| El mínimo de pasos | Anchura (BFS) |
| Grupos conectados | Profundidad (DFS) |
| En qué orden, con requisitos | Orden topológico |
| El camino más barato | Dijkstra |
| Todas las combinaciones | Vuelta atrás |
| El mínimo, el máximo, cuántas formas | Dinámica |

## El tamaño también es una pista

Contando con unos cien millones de operaciones simples por segundo, que es una cuenta a ojo:

| Datos | Te cabe |
|---|---|
| 20 | `O(2ⁿ)` |
| 5.000 | `O(n²)` |
| 1.000.000 | `O(n log n)` |
| Mil millones | `O(log n)` |

Si no te dan el tamaño, **pregúntalo**.

## Cinco pasos en voz alta

1. **Repite el problema** con tus palabras y pregunta: ¿vacío?, ¿repetidos?, ¿negativos?
2. **Un ejemplo pequeño** a mano.
3. **La solución simple**, con su coste. Funciona, y ya tienes algo.
4. **Mejórala:** ¿qué trabajo se repite? Di la idea y espera su visto bueno antes de escribir.
5. **Escribe y prueba** con tu ejemplo, línea a línea. Después, el vacío y el de un solo elemento.

Un ejemplo: «¿Qué letra es la primera que no se repite en un texto?». Simple: por cada letra, recorrer todo, `O(n²)`. Se repite el contar. Así que se cuenta una vez:

```java
static char primeraUnica(String texto) {
    Map<Character, Integer> veces = new HashMap<>();
    for (char c : texto.toCharArray()) veces.merge(c, 1, Integer::sum);
    for (char c : texto.toCharArray())
        if (veces.get(c) == 1) return c;
    return '-';
}
```

Dos pasadas: `O(n)`.

**Qué cedes:** pensar en voz alta te frena un poco. Callar cinco minutos deja a quien entrevista sin saber cómo piensas, y sin poder darte una pista.

**En la entrevista:** si te atascas, dilo y vuelve al ejemplo pequeño. Una solución simple que funciona vale más que una brillante a medias.
