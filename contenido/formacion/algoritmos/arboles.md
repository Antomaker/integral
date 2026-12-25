Un árbol empieza en una **raíz** y cada nodo tiene hijos. El HTML, las carpetas y los menús son árboles. En un árbol *binario*, cada nodo tiene como mucho dos.

```java
record Arbol(int valor, Arbol izq, Arbol der) {}

static int altura(Arbol a) {
    return a == null ? 0 : 1 + Math.max(altura(a.izq()), altura(a.der()));
}
```

Casi todos los ejercicios tienen esa forma: qué contesta un árbol vacío, qué contestan los hijos y cómo se juntan.

## En qué orden visitarlo

```
      4
    2   6
   1 3 5 7
```

| Orden | Resultado | Para qué |
|---|---|---|
| Yo, izquierda, derecha | 4 2 1 3 6 5 7 | Copiar el árbol |
| Izquierda, yo, derecha | 1 2 3 4 5 6 7 | Sacarlo ordenado, si es de búsqueda |
| Izquierda, derecha, yo | 1 3 2 5 7 6 4 | Borrar: primero los hijos |
| Por niveles | 4 2 6 1 3 5 7 | Lo más cercano a la raíz |

```java
static void enOrden(Arbol a, List<Integer> salida) {
    if (a == null) return;
    enOrden(a.izq(), salida);
    salida.add(a.valor());
    enOrden(a.der(), salida);
}
```

Los otros dos cambian la línea del `add` de sitio. Por niveles es distinto: usa una cola.

```java
static List<List<Integer>> niveles(Arbol raiz) {
    List<List<Integer>> salida = new ArrayList<>();
    Queue<Arbol> cola = new ArrayDeque<>();
    if (raiz != null) cola.offer(raiz);
    while (!cola.isEmpty()) {
        List<Integer> nivel = new ArrayList<>();
        for (int quedan = cola.size(); quedan > 0; quedan--) {
            Arbol a = cola.poll();
            nivel.add(a.valor());
            if (a.izq() != null) cola.offer(a.izq());
            if (a.der() != null) cola.offer(a.der());
        }
        salida.add(nivel);
    }
    return salida;
}
```

`cola.size()` se guarda **antes** de empezar el nivel, porque la cola crece mientras tanto.

**Qué cedes:** recorrerlo entero es `O(n)`. La recursión gasta memoria según la altura; por niveles, según el nivel más ancho.
