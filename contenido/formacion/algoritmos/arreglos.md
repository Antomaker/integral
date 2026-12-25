Un arreglo es una fila de casillas seguidas. Para leer la número 500, el ordenador calcula dónde está y va directo: `O(1)`.

Lo caro es **meter algo en medio**: hay que correr todo lo que va detrás.

## Un arreglo que crece

`ArrayList` guarda un arreglo por dentro. Cuando se llena, crea otro mayor y copia todo. Una versión mínima:

```java
static class Lista {
    int[] datos = new int[2];
    int tamano, copias;

    void anadir(int valor) {
        if (tamano == datos.length) {
            datos = Arrays.copyOf(datos, datos.length * 2);
            copias += tamano;
        }
        datos[tamano++] = valor;
    }
}
```

Al añadir 1.000.000 de números hizo 1.048.574 copias: **una por número**, más o menos. Aunque alguna vez toque copiarlo todo, de media añadir al final es `O(1)`. Se llama coste *amortizado*.

Si creciera de una en una, copiaría unas 500.000 por número.

## Al final o al principio

Añadir 100.000 números a un `ArrayList`:

| Dónde | Tiempo |
|---|---|
| Al final, `add(x)` | 3,9 ms |
| Al principio, `add(0, x)` | 1.884 ms |

Cada `add(0, x)` corre toda la lista. Dentro de un bucle, eso es `O(n²)` sin que se vea ningún segundo bucle.

**Qué cedes:** duplicar deja huecos vacíos, hasta la mitad del arreglo. Si sabes cuántos serán, `new ArrayList<>(100_000)` evita las copias.

**En la entrevista:** busca las operaciones caras escondidas en un bucle: `add(0, x)`, `remove(0)`, `lista.contains(x)` y sumar textos con `+`.
