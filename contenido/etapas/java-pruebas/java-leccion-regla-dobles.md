Un encargo parecido al tuyo, de principio a fin. El timbre de un portal.

> `Portal.llamar(piso)` pregunta a `Vecinos` si hay alguien. Si lo hay, abre la `Puerta` **una** vez y devuelve `true`. Si no, no la toca y devuelve `false`.

```java
interface Vecinos { boolean hayAlguien(String piso); }
interface Puerta  { void abrir(String piso); }
```

## Paso 1. Dobles y lo que se prueba

Como campos: JUnit hace unos nuevos para cada prueba.

```java
public class PortalTest {
    private final Vecinos vecinos = mock(Vecinos.class);
    private final Puerta puerta = mock(Puerta.class);
    private final Portal portal = new Portal(vecinos, puerta);
```

## Paso 2. Un camino, una historia

Hay dos caminos: hay alguien, o no. En cada uno se pregunta **qué devuelve** y **qué ha hecho**:

| | Devuelve | Puerta |
|---|---|---|
| hay alguien | `true` | se abre, una vez, ese piso |
| no hay nadie | `false` | **no se toca** |

## Paso 3. El camino bueno

```java
    @Test
    void siHayAlguienDiceQueSi() {
        when(vecinos.hayAlguien(any())).thenReturn(true);

        assertThat(portal.llamar("3B")).isTrue();
    }

    @Test
    void siHayAlguienAbreUnaVezEsePiso() {
        when(vecinos.hayAlguien(any())).thenReturn(true);

        portal.llamar("3B");

        verify(puerta, times(1)).abrir("3B");
    }
```

## Paso 4. El otro camino

Es el que se olvida, y el que más duele: abrir sin que haya nadie.

```java
    @Test
    void siNoHayNadieNoAbre() {
        when(vecinos.hayAlguien(any())).thenReturn(false);

        assertThat(portal.llamar("3B")).isFalse();
        verify(puerta, never()).abrir(any());
    }
}
```

## Paso 5. Rómpelo en la cabeza

- Abre siempre → lo descubre el `never()`.
- Abre dos veces → el `times(1)`.
- Abre otro piso → el `"3B"`. Con `any()` **no** se habría descubierto.

`any()` al preparar, el valor exacto al comprobar.
