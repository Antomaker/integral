Dos programas dan el mismo resultado. ¿Cuál es mejor? Se mira **cuánto crece el trabajo cuando crecen los datos**.

¿Hay algún número repetido? Primera idea: comparar cada uno con todos los demás.

```java
static boolean repetidoLento(int[] a) {
    for (int i = 0; i < a.length; i++)
        for (int j = i + 1; j < a.length; j++)
            if (a[i] == a[j]) return true;
    return false;
}
```

Segunda idea: recordar los que ya has visto.

```java
static boolean repetidoRapido(int[] a) {
    Set<Integer> vistos = new HashSet<>();
    for (int n : a)
        if (!vistos.add(n)) return true;   // add devuelve false si ya estaba
    return false;
}
```

Medido aquí, sin ningún repetido, que es el peor caso:

| Números | Comparar todos | Recordar |
|---|---|---|
| 10.000 | 17 ms | 0,4 ms |
| 100.000 | 1.817 ms | 23 ms |

Con diez veces más datos, la primera tarda unas cien veces más: es `O(n²)`. La segunda crece más o menos como los datos: `O(n)`.

## Los que verás

| Se escribe | Con 1.000.000 de datos | Ejemplo |
|---|---|---|
| `O(1)` | 1 paso | Leer una posición |
| `O(log n)` | 20 | Buscar partiendo por la mitad |
| `O(n)` | 1.000.000 | Recorrer una vez |
| `O(n log n)` | 20.000.000 | Ordenar |
| `O(n²)` | 1.000.000.000.000 | Un bucle dentro de otro |

Se quitan los números fijos: recorrer dos veces sigue siendo `O(n)`.

**Qué cedes:** la rápida gasta memoria, hasta un hueco por número. Casi siempre se cambia memoria por tiempo.

**En la entrevista:** di siempre los dos costes, el de tiempo y el de memoria, aunque no te los pidan.
