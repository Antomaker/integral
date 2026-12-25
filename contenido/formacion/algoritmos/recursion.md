Un método que se llama a sí mismo. Solo funciona con dos partes:

1. **Cuándo parar**: un caso tan pequeño que se contesta solo.
2. **Un paso que acerca** a ese caso.

¿Cuánto ocupa una carpeta? Sus archivos más lo que ocupen sus carpetas.

```java
record Carpeta(int archivos, List<Carpeta> dentro) {}

static int total(Carpeta c) {
    int suma = c.archivos();
    for (Carpeta hija : c.dentro()) suma += total(hija);
    return suma;
}
```

Aquí se para sola: una carpeta sin carpetas no entra en el bucle.

**Cómo leerla:** no sigas todas las llamadas con la cabeza. Da por bueno que `total(hija)` funciona y comprueba solo tu paso.

## Dos peligros

**Se acaba la pila.** Cada llamada pendiente ocupa sitio. Una suma recursiva de uno en uno reventó con `StackOverflowError` tras unas 19.000 llamadas en este equipo. La cifra cambia con la memoria y el método.

**Repite trabajo.** Cada número de Fibonacci es la suma de los dos anteriores:

```java
static long fib(int n) {
    return n < 2 ? n : fib(n - 1) + fib(n - 2);
}
```

`fib(40)` hizo **331.160.281 llamadas**, porque calcula lo mismo una y otra vez. Se arregla recordando: lo verás en «Programación dinámica».

**Cuándo pensar en esto:** datos dentro de datos, como carpetas, menús, comentarios con respuestas o árboles.

**Qué cedes:** se lee mejor que un bucle y gasta pila. Si la profundidad puede ser enorme, usa un bucle con tu propia pila.
