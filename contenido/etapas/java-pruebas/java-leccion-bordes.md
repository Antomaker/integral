La regla: «de 1 a 3 horas, 2 € cada una; a partir de 4, tarifa de día, 10 €».

¿Con qué números pruebas? La tentación es 2 y 8: uno de cada lado. Pasan los dos. Y este código también los pasa:

```java
return horas > 4 ? DIA : DOS.multiply(BigDecimal.valueOf(horas));
```

Falla con **4**, justo. Los errores viven donde la regla cambia de opinión: un `>` que debía ser `>=`.

{{paso 2}}

## Dónde mirar

Por cada frontera, **el último de un lado y el primero del otro**:

| Regla | Se prueba |
|---|---|
| desde 4 horas | 3 y **4** |
| gratis desde 20 € | 19,99 y **20** |
| de 1 a 30 días | 0, **1**, **30** y 31 |

Y los de siempre:

- el **cero**, y el primero por debajo;
- la lista **vacía**, la de uno;
- el texto vacío, el que solo tiene espacios;
- lo que **no debe aceptarse**.

## Probar que se niega

Rechazar también es una regla:

```java
@Test
void unTiempoNegativoSeRechaza() {
    assertThatThrownBy(() -> parking.precio(-1))
            .isInstanceOf(IllegalArgumentException.class);
}
```

La llamada va dentro de una función, con `() ->`. Si la escribieras suelta, la excepción saldría antes de que nadie pudiera mirarla.

## Lo que cedes

No puedes probarlo todo. Elegir bordes es decidir dónde crees que puede fallar, y siempre quedará algún sitio que no se te ocurrió. Cuando aparezca, escribe **primero la prueba** que lo enseña y después arréglalo: ese ya no vuelve.
