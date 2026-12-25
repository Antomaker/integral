La copia de la taza caduca. En ese instante hay cien personas mirándola. Las cien fallan **a la vez** y las cien van a la base a buscar lo mismo.

{{paso 5}}

Es una **avalancha** (*cache stampede*). La caché protegía a la base, y la base se había acostumbrado: quizá ya no aguanta sin ella.

## Que vaya uno

En Java, `synchronized` en un método deja entrar a **uno cada vez** en ese objeto. Los demás esperan en la puerta:

```java
public synchronized Producto leer(Long id) {
    …
}
```

El primero falla, va a la base y guarda la copia. Cuando entra el segundo, la copia ya está: acierto. Una lectura en lugar de cien.

También arregla otra cosa. Un `HashMap` no está pensado para que lo toquen varios a la vez: puede perder datos. Con `synchronized` en **todos** los métodos que lo usan, solo lo toca uno.

El precio: quien pide el plato espera aunque su copia esté lista, solo porque otro está trayendo la taza. Para una tienda pequeña vale. Las bibliotecas de caché hacen esperar solo a quienes piden lo mismo.

## Cuando se vacía entera

Peor que una copia caducada es reiniciar la caché: **todas** fallan a la vez. Se suaviza así:

- **TTL con un poco de azar**: 60 segundos más algo entre 0 y 10. Lo que se guardó a la vez no caduca a la vez.
- **Servir la vieja mientras llega la nueva**: uno va a por ella y los demás no esperan.
- **Un límite de peticiones a la base**: mejor contestar a algunos que no a nadie.

## Lo que cedes

Una caché que no puede faltar ya no es una ayuda: es otra pieza que puede tumbar la tienda. Pregúntate qué pasa si mañana arranca vacía, en plena hora punta.
