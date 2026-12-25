Cuando cada conexión tiene un **peso**, menos paradas puede salir más caro. De A a C directo son 10; pasando por B, 3 + 4 = 7.

El algoritmo de **Dijkstra** es la búsqueda por anchura con un cambio: en vez de atender al primero que llegó, atiende **al más cercano hasta ahora**. Es decir, un montículo en vez de una cola.

```java
record Tramo(String hasta, int coste) {}

static Map<String, Integer> distancias(Map<String, List<Tramo>> mapa, String desde) {
    Map<String, Integer> mejor = new TreeMap<>();
    Queue<Tramo> cerca = new PriorityQueue<>(Comparator.comparingInt(Tramo::coste));
    cerca.offer(new Tramo(desde, 0));
    while (!cerca.isEmpty()) {
        Tramo t = cerca.poll();
        if (mejor.putIfAbsent(t.hasta(), t.coste()) != null) continue;   // ya cerrado
        for (Tramo s : mapa.getOrDefault(t.hasta(), List.of()))
            if (!mejor.containsKey(s.hasta()))
                cerca.offer(new Tramo(s.hasta(), t.coste() + s.coste()));
    }
    return mejor;
}
```

**Por qué funciona:** al sacar el más cercano, ningún otro camino puede mejorarlo, porque los demás ya van por más lejos y solo pueden sumar.

**Por qué falla con pesos negativos:** justo por eso. Con A→B 2, A→C 5 y C→B −4, cerró B en **2**, y por C costaba 1. Para eso está Bellman-Ford, más lento.

Coste: `O(conexiones × log conexiones)` con esta versión.

## Cuál uso

| Conexiones | Algoritmo |
|---|---|
| Todas valen igual | Anchura (BFS) |
| Pesos de cero o más | Dijkstra |
| Alguno negativo | Bellman-Ford |

**La trampa:** poner la marca al meter en el montículo, como en BFS. Aquí se cierra **al sacar**: puede aparecer después un camino mejor.

**Qué cedes:** calcula la distancia a todos, aunque quieras uno. Si solo te importa un destino, para cuando lo saques.
