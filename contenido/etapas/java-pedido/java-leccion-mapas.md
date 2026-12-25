Un **mapa** guarda parejas: una **clave** y su **valor**. Cada clave aparece una sola vez. Para «cuántas unidades de cada producto», la clave es el producto y el valor, la cantidad.

```java
import java.util.HashMap;
import java.util.Map;

Map<String, Integer> cantidades = new HashMap<>();
cantidades.put("Taza", 1);
cantidades.put("Plato", 4);

cantidades.get("Taza");           // 1
cantidades.containsKey("Vaso");   // false
```

Se escribe `Integer` y no `int` porque entre `< >` solo caben objetos.

## `put` pisa lo que había

```java
cantidades.put("Taza", 2);
cantidades.get("Taza");    // 2, no 3
```

Para **sumar** a lo que ya hay está `merge`:

```java
cantidades.merge("Taza", 2, Integer::sum);
```

Se lee: «si *Taza* no está, guarda 2; si está, suma 2 a lo que tenga».

{{paso 2}}

## Preguntar por lo que no está

`get` con una clave que no existe devuelve `null`. Si lo guardas en un `int`, falla: `null` no es un número. Con `getOrDefault` dices qué quieres recibir en ese caso:

```java
int vasos = cantidades.getOrDefault("Vaso", 0);   // 0
```

## Recorrer las parejas

```java
for (Map.Entry<String, Integer> linea : cantidades.entrySet()) {
    System.out.println(linea.getKey() + ": " + linea.getValue());
}
```

`getKey()` es el producto y `getValue()`, su cantidad.

## Lo que cedes

`HashMap` encuentra una clave sin recorrer las demás, pero **no promete ningún orden** al recorrerlo. Si el orden importa, `LinkedHashMap` recuerda el de llegada y `TreeMap` ordena por clave; los dos cuestan algo más.
