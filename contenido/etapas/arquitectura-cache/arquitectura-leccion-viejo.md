La copia dice que la taza vale 19,90 €. En la base ya vale 24 €. Nadie ha avisado a la copia, así que sigue contestando 19,90.

¿Hasta cuándo? Sin más, **para siempre**.

Por eso cada copia lleva **fecha de caducidad**, el **TTL** (*time to live*). Pasado ese tiempo, es como si no estuviera.

{{paso 3}}

Se guarda junto al dato:

```java
record Copia(Producto producto, long caducaEn) {}
```

```java
long ahora = reloj.ahora();
copias.put(id, new Copia(leido, ahora + ttl));
```

Y al leer se exigen dos cosas:

```java
if (copia != null && ahora < copia.caducaEn()) {
    return copia.producto();
}
```

`long` es un entero como `int`, pero mucho más grande. Los relojes cuentan milisegundos desde 1970 y no caben en un `int`.

## Por qué un `reloj`

Si tu código llama a `System.currentTimeMillis()`, probar que una copia caduca en un minuto tarda un minuto. Si recibe el reloj por el constructor, la prueba le pasa uno que adelanta a mano:

```java
interface Reloj {
    long ahora();
}
```

Es el mismo principio de siempre: recibir, no crear.

## ¿Cuánto TTL?

No es una pregunta técnica. Es: **¿cuánto tiempo puede estar esto mal sin que le importe a nadie?**

| Dato | TTL razonable |
|---|---|
| Categorías de la tienda | horas |
| Nombre y foto de un producto | minutos |
| Precio en la ficha | segundos, o pocos minutos |
| Precio **al cobrar**, existencias al confirmar | **sin caché**: se pregunta a la base |

Esa última fila es la importante. Enseñar un precio viejo es una molestia. Cobrarlo, o vender lo que no queda, es un problema.

## Lo que cedes

Un TTL largo ahorra más y miente más rato. Uno corto, al revés. No hay un valor bueno para todo.
