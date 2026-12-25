Una lista enlazada no guarda las casillas juntas. Cada nodo sabe **cuál es el siguiente**, y nada más.

```java
static class Nodo {
    int valor;
    Nodo sig;
    Nodo(int valor, Nodo sig) { this.valor = valor; this.sig = sig; }
}
```

Meter un nodo detrás de otro que ya tienes son dos cambios: `O(1)`. Llegar a la posición 500 son 500 pasos: `O(n)`.

## Darle la vuelta

El ejercicio más pedido. Tres nombres: el de antes, el actual y el siguiente.

```java
static Nodo invertir(Nodo cabeza) {
    Nodo antes = null;
    while (cabeza != null) {
        Nodo sig = cabeza.sig;   // guárdalo o pierdes el resto
        cabeza.sig = antes;
        antes = cabeza;
        cabeza = sig;
    }
    return antes;
}
```

## ¿Da vueltas?

Una lista mal enlazada puede no acabar nunca. Dos marcas, una a doble velocidad: si hay un círculo, la rápida alcanza a la lenta.

```java
static boolean tieneCiclo(Nodo cabeza) {
    Nodo lento = cabeza, rapido = cabeza;
    while (rapido != null && rapido.sig != null) {
        lento = lento.sig;
        rapido = rapido.sig.sig;
        if (lento == rapido) return true;
    }
    return false;
}
```

## ¿Y en el trabajo?

Casi nunca la usarás. Sumar 100.000 números pidiéndolos por posición, `lista.get(i)`: `ArrayList` 17 ms, `LinkedList` **7.838 ms**. Cada `get` vuelve a andar.

**Qué cedes:** ganas al insertar donde ya estás y pierdes ir directo a una posición.

**En la entrevista:** dibuja tres nodos y mueve las flechas. Prueba con la lista vacía y con un solo nodo.
