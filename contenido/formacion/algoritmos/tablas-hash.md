Un `HashMap` encuentra una clave entre un millón sin recorrerlas. ¿Cómo? **Calcula en qué casilla está.**

1. `hashCode()` convierte la clave en un número.
2. De ese número sale una casilla.
3. Si dos claves caen en la misma, conviven ahí y se distinguen con `equals()`. Es una *colisión*.

Con pocas colisiones, buscar es `O(1)` de media.

## Si todo cae en la misma casilla

Guardamos 20.000 claves con un `hashCode()` que siempre devuelve 1 y las buscamos todas:

| `hashCode()` | Tiempo |
|---|---|
| Normal, el de un `record` | 2,4 ms |
| Siempre 1 | **11.394 ms** |

Funciona, pero deja de ser rápido.

## La clave no debe cambiar

Si cambias un campo que entra en `hashCode()` después de guardar, el mapa mira en otra casilla y **no la encuentra**, aunque siga dentro. Usa claves inmutables: `String`, `Integer` o un `record`.

## El ejercicio más conocido

Dos números que sumen un valor, en una lista **sin ordenar**. Para cada uno, pregunta si ya pasó el que le falta.

```java
static int[] dosQueSuman(int[] a, int suma) {
    Map<Integer, Integer> donde = new HashMap<>();
    for (int i = 0; i < a.length; i++) {
        Integer otro = donde.get(suma - a[i]);
        if (otro != null) return new int[] {otro, i};
        donde.put(a[i], i);
    }
    return new int[0];
}
```

Guardar **después** de mirar evita usar el mismo número dos veces.

## Agrupar

Palabras con las mismas letras: la clave es la palabra con sus letras ordenadas.

```java
static Collection<List<String>> mismasLetras(List<String> palabras) {
    Map<String, List<String>> grupos = new TreeMap<>();
    for (String p : palabras) {
        char[] letras = p.toCharArray();
        Arrays.sort(letras);
        grupos.computeIfAbsent(new String(letras), k -> new ArrayList<>()).add(p);
    }
    return grupos.values();
}
```

**Cuándo pensar en esto:** «¿ya lo he visto?», «¿cuántas veces?», «agrupa por…».

**Qué cedes:** memoria y orden. Un `HashMap` no promete ninguno.
