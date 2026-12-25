Un encargo parecido al tuyo, de principio a fin. La entrada del museo.

> Menos de 6 años, gratis. De 6 a 17, 4 €. Desde 18, 9 €. Una edad negativa lanza `IllegalArgumentException`.

`Entrada` tiene un método, `BigDecimal precio(int edad)`.

## Paso 1. Dibuja la regla como una línea

```
 … -1 │ 0 ……… 5 │ 6 ……… 17 │ 18 ………
error │  gratis │    4 €    │   9 €
```

Cada `│` es una frontera. Hay tres.

## Paso 2. Los dos lados de cada una

| Edad | Debe salir |
|---|---|
| −1 | excepción |
| 0 | 0 € |
| 5 | 0 € |
| 6 | 4 € |
| 17 | 4 € |
| 18 | 9 € |

Seis casos, y ninguno es 10 ni 40. Si los bordes están bien, lo de en medio también lo estará casi siempre.

## Paso 3. Cada caso, una prueba con nombre

```java
public class EntradaTest {
    private final Entrada entrada = new Entrada();

    @Test
    void conCincoAnosTodaviaEsGratis() {
        assertThat(entrada.precio(5)).isEqualByComparingTo("0");
    }

    @Test
    void conSeisAnosYaPagaCuatroEuros() {
        assertThat(entrada.precio(6)).isEqualByComparingTo("4");
    }

    @Test
    void unaEdadNegativaSeRechaza() {
        assertThatThrownBy(() -> entrada.precio(-1)).isInstanceOf(IllegalArgumentException.class);
    }
}
```

Y las otras tres, igual.

## Paso 4. Rómpelo en la cabeza

Por cada fallo que se te ocurra, pregunta: **¿qué prueba se pondría en rojo?**

| Fallo | La que lo descubre |
|---|---|
| `edad <= 6` es gratis | la de 6 |
| los mayores pagan desde los 17 | la de 17 |
| el 0 se rechaza | la de 0 |
| nadie mira los negativos | la de −1 |

Si un fallo no tiene ninguna al lado, falta una prueba.
