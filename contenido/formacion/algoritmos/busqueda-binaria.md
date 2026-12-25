En una lista ordenada, mira el del medio. ¿Buscas uno mayor? Tira la mitad izquierda. Repite.

Entre 1.000.000 de números hicieron falta **20 pasos** como mucho. De una en una, hasta un millón.

```java
static int buscar(int[] a, int valor) {
    int izq = 0, der = a.length - 1;
    while (izq <= der) {
        int medio = izq + (der - izq) / 2;
        if (a[medio] == valor) return medio;
        if (a[medio] < valor) izq = medio + 1;
        else der = medio - 1;
    }
    return -1;
}
```

Tres sitios donde se falla:

- `izq <= der`, con el igual. Sin él no miras el último que queda.
- `medio + 1` y `medio - 1`. Sin eso, puede no acabar nunca.
- `(izq + der) / 2` se desborda con números enormes y sale negativo.

## El primero que cumple

Más útil que buscar un valor: encontrar **dónde cambia la respuesta** de no a sí.

```java
static int primeroNoMenor(int[] a, int valor) {
    int izq = 0, der = a.length;
    while (izq < der) {
        int medio = izq + (der - izq) / 2;
        if (a[medio] < valor) izq = medio + 1;
        else der = medio;   // puede ser este: no lo tires
    }
    return izq;
}
```

Devuelve dónde habría que insertar el valor. Si todos son menores, el largo del arreglo.

La misma idea sirve sin arreglo. «La versión 1 va bien y la 900 falla, ¿cuál lo rompió?» es una búsqueda binaria: `git bisect`.

**Cuándo pensar en esto:** está ordenado, o la respuesta pasa de no a sí una sola vez.

**Qué cedes:** hace falta orden. Ordenar para buscar una sola vez cuesta más que recorrer.
