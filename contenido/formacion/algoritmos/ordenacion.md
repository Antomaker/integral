En el trabajo usarás `sort`. En la entrevista te preguntan **cómo ordena** y cuánto cuesta.

## Inserción: como las cartas en la mano

```java
static void insercion(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int carta = a[i], j = i - 1;
        while (j >= 0 && a[j] > carta) a[j + 1] = a[j--];
        a[j + 1] = carta;
    }
}
```

`O(n²)`. Pero si ya está casi ordenado, apenas trabaja.

## Mezcla: partir y juntar

Parte por la mitad, ordena cada mitad y junta dos listas ya ordenadas, que es fácil: compara los primeros.

```java
static int[] mezcla(int[] a) {
    if (a.length < 2) return a;
    int[] izq = mezcla(Arrays.copyOfRange(a, 0, a.length / 2));
    int[] der = mezcla(Arrays.copyOfRange(a, a.length / 2, a.length));
    int[] r = new int[a.length];
    for (int i = 0, j = 0, k = 0; k < r.length; k++)
        r[k] = j == der.length || (i < izq.length && izq[i] <= der[j]) ? izq[i++] : der[j++];
    return r;
}
```

Se parte unas `log n` veces y en cada nivel se juntan `n`: `O(n log n)`.

Con 100.000 números al azar:

| Método | Tiempo |
|---|---|
| Inserción | 3.484 ms |
| Mezcla | 33 ms |
| `Arrays.sort` | 24 ms |

## Estable

Ordenas pedidos por fecha y después por cliente. Si el orden es **estable**, los de cada cliente siguen por fecha. En Java, ordenar objetos (`List.sort`) es estable. Con números sueltos da igual: dos 7 son idénticos.

**Rápido (*quicksort*)**, el otro nombre que sale: elige un pivote, pone a un lado los menores y al otro los mayores, y repite. Necesita menos memoria; con malos pivotes cae a `O(n²)`.

**Qué cedes:** mezcla usa otro arreglo igual de grande.

**En la entrevista:** comparando, no se puede bajar de `O(n log n)`. Pero antes de ordenar, pregunta si hace falta: para el mayor basta una pasada.
