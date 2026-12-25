Un encargo parecido al tuyo, de principio a fin. La impresora de una biblioteca.

> Caben **4** trabajos en espera; si está llena, dice que no. Si alguien manda **otra vez el mismo** trabajo porque no veía nada, no se apunta dos veces. Se imprimen **en el orden de llegada**. Y quiere decir cuántos minutos faltan, a 3 trabajos por minuto.

## Paso 1. ¿Qué guarda el orden?

Una lista serviría, pero sacar siempre **el primero** es justo lo que hace una cola. En Java, `ArrayDeque`:

```java
private final Deque<String> espera = new ArrayDeque<>();
```

- `addLast(x)` lo pone al final.
- `pollFirst()` saca el primero, o da `null` si no hay nadie.
- `size()`, `isEmpty()` y `contains(x)`, como en una lista.

## Paso 2. Meter, con sus tres casos

```java
public boolean mandar(String trabajo) {
    if (espera.contains(trabajo)) {
        return true;
    }
    if (espera.size() >= 4) {
        return false;
    }
    espera.addLast(trabajo);
    return true;
}
```

El orden de los dos `if` importa. Con la cola llena, llega otra vez un trabajo que **ya está dentro**. ¿Qué se le dice? Que sí: está apuntado. Al revés, se le diría que no, y lo mandaría otra vez.

## Paso 3. Sacar unos cuantos

Se piden 3 y quizá solo hay 2:

```java
List<String> salen = new ArrayList<>();
while (salen.size() < cuantos && !espera.isEmpty()) {
    salen.add(espera.pollFirst());
}
return salen;
```

Dos condiciones: que falten por sacar, y que quede alguien.

## Paso 4. ¿Cuánto falta?

Con 4 trabajos, a 3 por minuto, son **2** minutos: el segundo minuto va a medias, pero hay que esperarlo. `4 / 3` en enteros da 1. Se queda corto.

Para redondear **hacia arriba** con enteros, se suma antes lo que falta para completar un grupo:

```java
return (espera.size() + porMinuto - 1) / porMinuto;
```

| Esperando | `(n + 2) / 3` |
|---|---|
| 0 | 0 |
| 1 | 1 |
| 3 | 1 |
| 4 | 2 |

## Paso 5. ¿De dónde sale el 4?

De la espera que estás dispuesto a prometer. A 3 por minuto, 4 son menos de dos minutos. Si prometieras diez, cabrían 30. **El máximo no es un límite de memoria: es una promesa de tiempo.**
