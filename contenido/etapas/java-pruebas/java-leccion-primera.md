La biblioteca se llama **JUnit**. Una prueba es un método sin parámetros, marcado con `@Test`:

```java
class ParkingTest {

    @Test
    void laPrimeraHoraCuestaDosEuros() {
        Parking parking = new Parking();                    // preparar

        BigDecimal precio = parking.precio(1);              // hacer

        assertThat(precio).isEqualByComparingTo("2");       // comprobar
    }
}
```

Tres partes, siempre las mismas:

1. **Preparar** lo necesario.
2. **Hacer** una sola cosa: la que se prueba.
3. **Comprobar** el resultado.

{{paso 1}}

## Comprobar

`assertThat` viene de otra biblioteca, **AssertJ**. Si no se cumple, la prueba falla y dice qué esperaba y qué ha llegado:

| Para | Se escribe |
|---|---|
| ser igual | `assertThat(n).isEqualTo(3)` |
| verdadero o falso | `assertThat(b).isTrue()` · `.isFalse()` |
| el mismo **precio** | `assertThat(p).isEqualByComparingTo("5")` |
| una lista | `assertThat(lista).containsExactly("a", "b")` |
| que lance una excepción | `assertThatThrownBy(() -> …).isInstanceOf(X.class)` |

La del precio tiene su motivo. Con `isEqualTo`, un `BigDecimal` de `5` y uno de `5.00` son **distintos**, como ya viste. `isEqualByComparingTo` compara el valor.

## El nombre dice la regla

`test1` no dice nada cuando falla. `laPrimeraHoraCuestaDosEuros`, sí: lees el nombre y sabes qué se ha roto sin abrir el código.

Si al ponerle nombre te sale una «y», son dos pruebas.

## Cada una por su cuenta

JUnit crea un objeto **nuevo** de la clase para cada prueba. Los campos empiezan limpios, y ninguna depende de que otra haya ido antes.

## Lo que cedes

Cada prueba es código que también se mantiene. Cuando la regla cambie, cambiará con ella. Por eso se prueban **reglas**, no líneas.
