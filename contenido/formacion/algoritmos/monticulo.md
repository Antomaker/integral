Quieres siempre **el más urgente**, y no paran de llegar. Ordenar la lista cada vez es un desperdicio: solo te importa el primero.

Un montículo (*heap*) es un árbol con una regla más floja: **cada padre es menor o igual que sus hijos**. El menor está arriba y el resto, a medio ordenar.

| Operación | Coste |
|---|---|
| Mirar el menor | `O(1)` |
| Meter | `O(log n)` |
| Sacar el menor | `O(log n)` |

No necesita nodos: se guarda en un arreglo. Los hijos de la casilla `i` están en `2i + 1` y `2i + 2`.

En Java es `PriorityQueue`.

## Los k mayores

Los 10 mayores de 1.000.000. Guarda solo 10 y tira el menor cuando entra uno más.

```java
static List<Integer> mayores(int[] a, int k) {
    Queue<Integer> mejores = new PriorityQueue<>();
    for (int n : a) {
        mejores.offer(n);
        if (mejores.size() > k) mejores.poll();   // sale el menor
    }
    List<Integer> salida = new ArrayList<>(mejores);
    salida.sort(Comparator.reverseOrder());
    return salida;
}
```

Para los **mayores** se usa un montículo de **mínimos**. Suena al revés: arriba está el que hay que echar.

Cuesta `O(n log k)` y guarda 10 números, no un millón. Por eso sirve con datos que llegan sin parar, donde ordenar ni siquiera es posible.

**La trampa:** recorrer una `PriorityQueue` con `for`, o imprimirla, **no** la da ordenada. Con `[5, 1, 4, 2, 3]` salió `[1, 2, 4, 5, 3]`. Solo `poll` respeta el orden.

**Cuándo pensar en esto:** «los k mayores», «el siguiente más urgente», «junta varias listas ordenadas».

**Qué cedes:** no sirve para buscar uno cualquiera: hay que mirarlos todos.
