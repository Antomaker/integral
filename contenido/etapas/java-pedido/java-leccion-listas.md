Una **lista** guarda elementos en orden y admite repetidos.

```java
import java.util.ArrayList;
import java.util.List;

List<String> cesta = new ArrayList<>();
cesta.add("Taza");
cesta.add("Plato");
cesta.add("Taza");

cesta.get(0);              // "Taza"
cesta.size();              // 3
cesta.contains("Plato");   // true
```

- Entre `< >` va **qué guarda**: esta lista solo admite textos, y `cesta.add(5)` no compila.
- `List` es lo que sabe hacer; `ArrayList`, quien lo hace. Declara con el primero y crea con el segundo.
- La primera posición es la **0**, no la 1.

{{paso 1}}

## Recorrerla

```java
for (String producto : cesta) {
    System.out.println(producto);
}
```

Se lee «para cada producto de la cesta».

## Lo que cedes

¿Cuántas tazas hay en la cesta? Tienes que recorrerla entera y contar. La lista es buena para «en qué orden» y mala para «cuánto de cada».

| Tipo de lista | Úsala para |
|---|---|
| `ArrayList` | casi siempre |
| `LinkedList` | meter y sacar por los extremos, como en una cola |
