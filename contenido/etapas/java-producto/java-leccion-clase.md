Una **clase** es el plano: dice qué datos tendrá algo y qué sabe hacer. Un **objeto** es una pieza construida con ese plano.

```java
class Carta {
    String destinatario;      // campos: lo que sabe
    int hojas;

    int peso() {              // método: lo que hace
        return 5 + hojas * 4;
    }
}
```

Con un solo plano construyes todas las que quieras, y cada una tiene sus propios datos:

```java
Carta una = new Carta();
una.destinatario = "Ana";
una.hojas = 2;

Carta otra = new Carta();
otra.hojas = 1;

una.peso();    // 13
otra.peso();   // 9
```

## Leer una línea de método

`int peso()` dice tres cosas:

| Parte | Significa |
|---|---|
| `int` | qué devuelve. Si no devuelve nada, se escribe `void` |
| `peso` | cómo se llama |
| `()` | qué necesita para trabajar. Aquí, nada |

`return` entrega el resultado y termina el método.

## La variable no es el objeto

```java
Carta copia = una;
copia.hojas = 10;
una.hojas;     // 10
```

`copia` y `una` señalan **la misma carta**. Para tener otra hace falta otro `new`. Recuérdalo: será la razón de que tu `Producto` no se pueda modificar.

## Lo que cedes

Una clase es más código que dos variables sueltas. A cambio, la regla «cómo se calcula el peso» vive en un solo sitio.
