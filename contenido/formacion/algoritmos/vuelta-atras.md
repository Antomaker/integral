Hay que probar combinaciones: elige, sigue y, si no sirve, **deshaz y prueba otra**. Se llama *backtracking*.

Todos los grupos que se pueden formar con unos productos:

```java
static List<List<String>> grupos(List<String> cosas) {
    List<List<String>> salida = new ArrayList<>();
    probar(cosas, 0, new ArrayList<>(), salida);
    return salida;
}

static void probar(List<String> cosas, int desde, List<String> llevo, List<List<String>> salida) {
    salida.add(new ArrayList<>(llevo));   // una copia
    for (int i = desde; i < cosas.size(); i++) {
        llevo.add(cosas.get(i));               // elijo
        probar(cosas, i + 1, llevo, salida);   // sigo
        llevo.removeLast();                    // deshago
    }
}
```

Con 3 cosas salen 8 grupos; con 20, 1.048.576. Cada cosa más **duplica** el trabajo: `O(2ⁿ)`.

**La trampa:** guardar `llevo` sin copiar. Es siempre la misma lista: al final tendrías ocho veces la lista vacía.

## Cortar pronto

Lo que lo hace útil es **no seguir por donde ya no puede salir bien**. Colocar 8 reinas de ajedrez sin que se amenacen:

```java
static int reinas(int n, int fila, int[] columna) {
    if (fila == n) return 1;
    int total = 0;
    for (int c = 0; c < n; c++) {
        columna[fila] = c;
        if (libre(columna, fila)) total += reinas(n, fila + 1, columna);
    }
    return total;
}

static boolean libre(int[] columna, int fila) {
    for (int f = 0; f < fila; f++)
        if (columna[f] == columna[fila]
                || Math.abs(columna[f] - columna[fila]) == fila - f) return false;
    return true;
}
```

Hay 92 soluciones. Una reina por fila da 16.777.216 tableros. Cortando en cuanto dos se amenazan, bastó con probar **15.720** posiciones.

**Cuándo pensar en esto:** «todas las combinaciones», sudokus, y datos pequeños: 20 elementos, no 20.000.

**Qué cedes:** sigue creciendo muy deprisa. Si solo piden **cuántas** hay o **la mejor**, mira antes si vale la programación dinámica.
