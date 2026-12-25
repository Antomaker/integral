Tienes números **ordenados** y buscas dos que sumen 14. Probar todas las parejas es `O(n²)`. Con dos marcas basta una pasada.

```java
static int[] pareja(int[] a, int suma) {
    int izq = 0, der = a.length - 1;
    while (izq < der) {
        int s = a[izq] + a[der];
        if (s == suma) return new int[] {izq, der};
        if (s < suma) izq++;   // falta: sube el pequeño
        else der--;            // sobra: baja el grande
    }
    return new int[0];
}
```

Con `[1, 3, 4, 8, 10, 15]` y 14: 1+15 sobra, 1+10 falta, 3+10 falta, 4+10 es.

**Por qué no se salta ninguna:** si 1+10 no llega, el 1 ya no llega con nadie, porque 10 es el mayor que queda. Se descarta entero.

## Una marca que lee y otra que escribe

Quitar los repetidos de un arreglo ordenado, sin crear otro:

```java
static int quitarRepetidos(int[] a) {
    if (a.length == 0) return 0;
    int escribe = 1;
    for (int lee = 1; lee < a.length; lee++)
        if (a[lee] != a[lee - 1]) a[escribe++] = a[lee];
    return escribe;   // cuántos quedan
}
```

Leer `a[lee - 1]` es seguro: si esa casilla ya se reescribió, fue con su mismo valor.

**Cuándo pensar en esto:** datos ordenados y una pareja, o «hazlo sin usar más memoria».

**Qué cedes:** la primera solo vale si está ordenado. Si no lo está, ordenar cuesta `O(n log n)`; recordar en un `HashMap` cuesta `O(n)` y memoria.
