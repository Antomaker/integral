Una cola es la fila del supermercado: sale primero **el primero que entró**. Turnos, impresoras y mensajes funcionan así.

En Java, `ArrayDeque` otra vez: `offer` añade al final y `poll` saca del principio. Si está vacía, `poll` devuelve `null`; `remove` lanza una excepción.

## Por dentro: un círculo

Sacar el primero de un arreglo obligaría a correr al resto. El truco es no mover nada: se mueve **la marca de inicio**, y al llegar al final se vuelve a la casilla 0.

```java
static class Cola {
    final int[] datos;
    int inicio, tamano;
    Cola(int capacidad) { datos = new int[capacidad]; }

    boolean poner(int valor) {
        if (tamano == datos.length) return false;   // llena
        datos[(inicio + tamano++) % datos.length] = valor;
        return true;
    }

    int sacar() {
        if (tamano == 0) throw new NoSuchElementException("cola vacía");
        int valor = datos[inicio];
        inicio = (inicio + 1) % datos.length;
        tamano--;
        return valor;
    }
}
```

El resto de dividir, `%`, es lo que cierra el círculo. Poner y sacar son `O(1)`.

## Cola con dos pilas

Pregunta clásica. Una recibe; la otra entrega. Al volcar la primera en la segunda, el orden se da la vuelta.

```java
static class ColaConPilas {
    final Deque<Integer> entra = new ArrayDeque<>(), sale = new ArrayDeque<>();

    void poner(int valor) { entra.push(valor); }

    int sacar() {
        if (sale.isEmpty())
            while (!entra.isEmpty()) sale.push(entra.pop());
        return sale.pop();
    }
}
```

Volcar **solo si `sale` está vacía**; si no, se mezcla el orden. Cada dato se mueve una vez: `O(1)` de media.

**Qué cedes:** la cola circular tiene un tope. Hay que decidir qué pasa al llenarse: rechazar, esperar o crecer.
