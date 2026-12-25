Elegir la colección es elegir **qué te sale barato**.

| Quiero… | Uso | Por qué |
|---|---|---|
| Una lista con orden | `ArrayList` | Va directa a la posición: `O(1)` |
| Quitar y poner al principio | `ArrayDeque` o `LinkedList` | No mueve al resto |
| No repetir | `HashSet` | Rechaza duplicados; sin orden garantizado |
| Buscar por clave | `HashMap` | `get` cuesta `O(1)` de media |
| Claves ordenadas | `TreeMap` | Ordena siempre; algo más lento |
| Recordar el orden de llegada | `LinkedHashMap` | Guarda además ese orden |

```java
Map<String, Integer> stock = new HashMap<>();
stock.put("taza", 5);
System.out.println(stock.getOrDefault("plato", 0));   // 0, sin null

for (Map.Entry<String, Integer> e : stock.entrySet()) {
    System.out.println(e.getKey() + ": " + e.getValue());
}
```

`entrySet()` da clave y valor de una vez. Recorrer las claves y pedir cada valor busca dos veces.

## Dos trampas

- **Para que `HashSet` y `HashMap` reconozcan tus objetos**, la clase debe definir `equals()` y `hashCode()` juntos. Un `record` ya los trae.
- `Collections.unmodifiableList(lista)` es una **ventana**: no deja cambiar, pero si alguien cambia la lista original, tú lo ves. `List.copyOf(lista)` sí es una copia.

Un `Iterator` recorre elemento a elemento. `ListIterator` va además hacia atrás y puede modificar.

**Qué cedes:** todo lo que es rápido buscando ocupa más memoria, y lo ordenado tarda más en insertar.
