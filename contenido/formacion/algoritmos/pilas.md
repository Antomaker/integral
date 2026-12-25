Una pila es un montón de platos: sale primero **el último que entró**. Así funcionan deshacer, el botón atrás y las llamadas entre métodos.

En Java se usa `ArrayDeque`, con `push`, `pop` y `peek`. La clase `Stack` sigue ahí, pero su propia documentación recomienda `Deque`.

## Paréntesis bien cerrados

```java
static boolean equilibrado(String texto) {
    Map<Character, Character> pareja = Map.of(')', '(', ']', '[', '}', '{');
    Deque<Character> abiertos = new ArrayDeque<>();
    for (char c : texto.toCharArray()) {
        if (pareja.containsValue(c)) abiertos.push(c);
        else if (pareja.containsKey(c)
                && (abiertos.isEmpty() || abiertos.pop() != pareja.get(c))) return false;
    }
    return abiertos.isEmpty();
}
```

`([)]` falla: al llegar `)`, lo último abierto es `[`. Y `((` falla al final, porque quedan sin cerrar.

## Los que siguen esperando

Para cada día, ¿cuántos faltan para uno más cálido? La pila guarda los días que **aún no tienen respuesta**.

```java
static int[] diasHastaCalor(int[] grados) {
    int[] espera = new int[grados.length];
    Deque<Integer> pendientes = new ArrayDeque<>();
    for (int hoy = 0; hoy < grados.length; hoy++) {
        while (!pendientes.isEmpty() && grados[pendientes.peek()] < grados[hoy]) {
            int dia = pendientes.pop();
            espera[dia] = hoy - dia;
        }
        pendientes.push(hoy);
    }
    return espera;
}
```

Hay un bucle dentro de otro y, aun así, es `O(n)`: cada día entra una vez y sale como mucho una.

**Cuándo pensar en esto:** cosas anidadas, o «el siguiente mayor».

**Qué cedes:** solo ves lo de arriba. Para buscar en medio, no es tu estructura.
