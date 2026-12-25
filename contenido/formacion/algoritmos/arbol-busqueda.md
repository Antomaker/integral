Un árbol con una regla: **a la izquierda, los menores; a la derecha, los mayores**. En todo el árbol, no solo entre padre e hijo.

```java
static class Nodo {
    final int valor;
    Nodo izq, der;
    Nodo(int valor) { this.valor = valor; }
}

static boolean contiene(Nodo n, int valor) {
    while (n != null && n.valor != valor) n = valor < n.valor ? n.izq : n.der;
    return n != null;
}

static Nodo meter(Nodo raiz, int valor) {
    if (raiz == null) return new Nodo(valor);
    Nodo n = raiz;
    while (n.valor != valor) {
        Nodo sig = valor < n.valor ? n.izq : n.der;
        if (sig == null) {
            sig = new Nodo(valor);
            if (valor < n.valor) n.izq = sig; else n.der = sig;
        }
        n = sig;
    }
    return raiz;
}
```

Cada paso descarta un lado, como en la búsqueda binaria.

## Si entran ya ordenados, se estropea

Con 10.000 números:

| Llegan | Altura |
|---|---|
| Al azar | 31 |
| Ordenados | **10.000** |

Ordenados, todos van a la derecha: es una lista enlazada, y buscar vuelve a ser `O(n)`.

Por eso existen los árboles que **se equilibran solos** al insertar. `TreeMap` y `TreeSet` usan uno, el rojo-negro, y aseguran `O(log n)`. Los índices de PostgreSQL usan otro, el B-tree, con muchos hijos por nodo para leer menos veces el disco.

## Comprobar que es de búsqueda

Mirar solo a los hijos no basta. Cada nodo tiene que caer entre unos límites, que se estrechan al bajar.

```java
static boolean valido(Nodo n, long min, long max) {
    if (n == null) return true;
    return min < n.valor && n.valor < max
            && valido(n.izq, min, n.valor)
            && valido(n.der, n.valor, max);
}
```

Se empieza con `Long.MIN_VALUE` y `Long.MAX_VALUE`.

**Qué cedes:** un `HashMap` busca más rápido, pero no sabe de orden. Elige el árbol cuando pidan «el siguiente», «entre 10 y 20» o «el menor».
