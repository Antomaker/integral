Programación dinámica es un nombre raro para una idea simple: **resuelve cada parte una vez y apunta el resultado**.

Sirve si se cumplen dos cosas: las partes **se repiten**, y la mejor solución se construye con las mejores de sus partes.

## Primera forma: recordar

Fibonacci otra vez, con un cuaderno:

```java
static long fib(int n, long[] apuntes) {
    if (n < 2) return n;
    if (apuntes[n] == 0) apuntes[n] = fib(n - 1, apuntes) + fib(n - 2, apuntes);
    return apuntes[n];
}
```

`fib(40)` pasó de 331.160.281 llamadas a **79**.

## Segunda forma: llenar una tabla

Las monedas que el método voraz no resolvía: 6 con monedas de 1, 3 y 4. Para dar 6, la última moneda fue un 1, un 3 o un 4. Lo mejor es **1 + lo mejor para lo que quedaba**.

```java
static int monedas(int[] tipos, int cantidad) {
    int[] mejor = new int[cantidad + 1];
    Arrays.fill(mejor, cantidad + 1);   // «imposible»
    mejor[0] = 0;
    for (int c = 1; c <= cantidad; c++)
        for (int m : tipos)
            if (m <= c) mejor[c] = Math.min(mejor[c], mejor[c - m] + 1);
    return mejor[cantidad] > cantidad ? -1 : mejor[cantidad];
}
```

| Cantidad | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Monedas | 0 | 1 | 2 | 1 | 1 | 2 | **2** |

Coste: cantidad × tipos de moneda.

## Cómo plantearla

1. **Qué significa** cada casilla. Dilo con una frase: «`mejor[c]` es el mínimo de monedas para dar `c`».
2. **De qué casillas sale.**
3. **Cuál se sabe ya**: `mejor[0] = 0`.
4. **En qué orden** se llenan, para que lo necesario ya esté.

Si no puedes decir el paso 1 en una frase, aún no la tienes.

**Cuándo pensar en esto:** «el mínimo», «el máximo» o «de cuántas formas», y probar todo repetiría cuentas.

**Qué cedes:** memoria para los apuntes. Muchas veces solo se usan las últimas casillas y basta con guardar esas.
