Esta prueba está en verde. Siempre lo estará:

```java
@Test
void calculaElPrecio() {
    parking.precio(3);
}
```

No comprueba nada. Esta otra, tampoco mucho:

```java
assertThat(parking.precio(3)).isNotNull();
```

Y esta es la peor, porque parece buena:

```java
BigDecimal esperado = DOS.multiply(BigDecimal.valueOf(horas));   // la misma cuenta que el código
assertThat(parking.precio(horas)).isEqualByComparingTo(esperado);
```

Si la cuenta está mal, está mal en los dos sitios, y coinciden. Lo esperado se escribe **a mano**: `"6"`.

## ¿Cómo sabes que una prueba sirve?

Rompe el código a propósito. Cambia un `>=` por un `>`, o devuelve cero. Si todo sigue en verde, nadie estaba mirando ahí.

{{paso 3}}

A cada código roto se le llama **mutante**, y hay herramientas que los fabrican solas: cambian una cosa cada vez, pasan las pruebas y cuentan cuántos han sobrevivido. Es lo que hace el taller en los retos de esta etapa.

## La cobertura engaña

La **cobertura** dice qué líneas se han ejecutado. La primera prueba de arriba ejecuta todo el método: 100 %. Y no comprueba nada.

Sirve al revés: una línea **sin** cubrir seguro que nadie la ha probado. Una cubierta, no se sabe.

## Verla fallar

La forma más barata de no caer en esto: escribe la prueba **antes** que el código y mírala en rojo. Si sale verde antes de que exista lo que prueba, la prueba está mal.

## Lo que cedes

Buscar mutantes tarda: hay que pasar las pruebas muchas veces. Se reserva para donde más duele equivocarse, como las cuentas de dinero.
