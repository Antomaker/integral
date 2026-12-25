Otro encargo completo, con los mismos ingredientes que el tuyo.

## El encargo

> Un chat limpia cada mensaje antes de publicarlo. Hoy lo hace con `if` por nombre. Haz que `Publicador` reciba **cualquier lista de filtros** y los aplique en orden. Escribe el filtro `Recortar`, que deja el texto en un máximo de letras; el máximo es 1 como mínimo. Un mensaje nunca se publica con más de 280 letras, digan lo que digan los filtros.

## Paso 1. ¿Qué tienen en común todos los filtros?

Entra un texto, sale un texto. Ese es el contrato, y no hace falta nada más:

```java
interface Filtro {
    String aplicar(String texto);
}
```

## Paso 2. Una pieza con su regla

`Recortar` tiene un dato y una condición: merece una clase. La condición va en el constructor, como siempre.

```java
class Recortar implements Filtro {
    private final int maximo;

    Recortar(int maximo) {
        if (maximo < 1) {
            throw new IllegalArgumentException("El máximo es 1 como mínimo");
        }
        this.maximo = maximo;
    }

    @Override
    public String aplicar(String texto) {
        return texto.substring(0, Math.min(maximo, texto.length()));
    }
}
```

## Paso 3. Recibir las piezas

El publicador no crea filtros: los pide. Y se queda con una **copia**, para que nadie añada uno después desde fuera.

```java
public class Publicador {
    private final List<Filtro> filtros;

    public Publicador(List<Filtro> filtros) {
        this.filtros = List.copyOf(filtros);
    }
```

## Paso 4. Aplicarlos en orden

Cada filtro trabaja sobre lo que dejó **el anterior**. Se guarda en la misma variable:

```java
    public String publicar(String texto) {
        String limpio = texto;
        for (Filtro filtro : filtros) {
            limpio = filtro.aplicar(limpio);
        }
        return limpio.substring(0, Math.min(280, limpio.length()));
    }
}
```

El fallo típico es escribir `filtro.aplicar(texto)`: cada uno partiría del original y solo contaría el último.

## Paso 5. La regla que no depende de las piezas

Las 280 letras las garantiza **el publicador**, al final. No confía en que los filtros se porten bien, porque mañana habrá uno escrito por otra persona.

En tu encargo, esa última regla es «nunca por debajo de cero». `BigDecimal` trae el método justo, que devuelve el mayor de dos:

```java
new BigDecimal("-3").max(BigDecimal.ZERO);    // 0
```

## Paso 6. Los casos que lo rompen

- Sin filtros, ¿sale el mensaje tal cual?
- Con dos, ¿se aplican los dos y en orden?
- Con una lambda que nadie había previsto, ¿funciona? Ese es el caso que prueba que el contrato es de verdad.
