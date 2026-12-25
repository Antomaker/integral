La otra forma de recorrer: sigue un camino **hasta el fondo** y, al no poder más, vuelve y prueba otro. Se llama DFS. No da el camino más corto; sirve para saber **qué está conectado** y en qué orden van las cosas.

## Contar islas

`1` es tierra y `0`, agua. Al pisar una isla, se recorre entera y se hunde para no contarla otra vez.

```java
static int islas(int[][] mapa) {
    int total = 0;
    for (int f = 0; f < mapa.length; f++)
        for (int c = 0; c < mapa[0].length; c++)
            if (mapa[f][c] == 1) {
                total++;
                hundir(mapa, f, c);
            }
    return total;
}

static void hundir(int[][] mapa, int f, int c) {
    if (f < 0 || c < 0 || f == mapa.length || c == mapa[0].length || mapa[f][c] == 0) return;
    mapa[f][c] = 0;
    hundir(mapa, f + 1, c);
    hundir(mapa, f - 1, c);
    hundir(mapa, f, c + 1);
    hundir(mapa, f, c - 1);
}
```

Cambia el mapa que recibe. Pregunta si puedes; si no, guarda aparte los visitados.

## Qué va antes: orden con requisitos

Spring pide Java; Docker pide Spring. ¿En qué orden se estudian? Empieza por lo que **no pide nada**. Al terminarlo, tacha ese requisito en los demás.

```java
static List<String> ordenar(Map<String, List<String>> pide) {
    Map<String, Integer> faltan = new TreeMap<>();
    Map<String, List<String>> abre = new HashMap<>();
    pide.forEach((tema, antes) -> {
        faltan.merge(tema, antes.size(), Integer::sum);
        for (String a : antes) {
            faltan.putIfAbsent(a, 0);
            abre.computeIfAbsent(a, k -> new ArrayList<>()).add(tema);
        }
    });
    Queue<String> listos = new ArrayDeque<>();
    faltan.forEach((tema, n) -> { if (n == 0) listos.offer(tema); });
    List<String> orden = new ArrayList<>();
    while (!listos.isEmpty()) {
        String tema = listos.poll();
        orden.add(tema);
        for (String t : abre.getOrDefault(tema, List.of()))
            if (faltan.merge(t, -1, Integer::sum) == 0) listos.offer(t);
    }
    return orden.size() == faltan.size() ? orden : List.of();   // vacío: hay un círculo
}
```

Es el *orden topológico*; esta forma se llama de Kahn, y usa una cola en vez de ir a fondo. Si A pide B y B pide A, ninguno llega a cero: **así se detecta un círculo**. Maven y Gradle resuelven un problema parecido con los módulos.

**Cuándo pensar en esto:** «cuántos grupos hay», «¿se puede llegar?», «¿en qué orden?».

**Qué cedes:** la versión recursiva gasta pila. En un mapa enorme con una sola isla puede reventar: usa una pila propia.
