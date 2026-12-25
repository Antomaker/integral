¿Cuál es el camino con **menos paradas**? Mira primero a los vecinos, después a los vecinos de los vecinos. Como una onda en el agua. Se llama BFS.

```java
static int saltos(Map<String, List<String>> vecinos, String desde, String hasta) {
    Map<String, Integer> distancia = new HashMap<>(Map.of(desde, 0));
    Queue<String> cola = new ArrayDeque<>(List.of(desde));
    while (!cola.isEmpty()) {
        String actual = cola.poll();
        if (actual.equals(hasta)) return distancia.get(actual);
        for (String v : vecinos.getOrDefault(actual, List.of()))
            if (distancia.putIfAbsent(v, distancia.get(actual) + 1) == null) cola.offer(v);
    }
    return -1;   // no se puede llegar
}
```

La cola es lo que asegura el orden: todo lo que está a 2 sale antes que lo que está a 3. Por eso, la **primera** vez que llegas es por el camino más corto.

`distancia` hace también de marca de visitados. Se marca **al meter en la cola**, no al sacar: si no, el mismo punto entra varias veces.

## Varios comienzos a la vez

Unas naranjas podridas contagian a sus vecinas cada minuto. ¿Cuándo están todas mal? No lances una búsqueda por cada una: **mete todas las podridas en la cola al empezar**, con distancia 0. La onda sale de todas.

Coste: `O(puntos + conexiones)`. Cada uno se mira una vez.

**Cuándo pensar en esto:** «el mínimo de pasos, saltos o cambios», cuando todos cuestan igual.

**Qué cedes:** guarda toda la onda en memoria, y puede ser ancha. Si las conexiones pesan distinto, menos paradas no es más corto: hace falta Dijkstra.
