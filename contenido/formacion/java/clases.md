Una **clase** es el plano. Un **objeto** es la casa construida con ese plano. Del mismo plano salen muchas casas, y pintar una no pinta las demás.

```java
class Caja {
    int valor = 10;          // atributo: lo que el objeto sabe

    void doblar() {          // método: lo que el objeto hace
        this.valor = this.valor * 2;
    }
}

Caja una = new Caja();       // new crea el objeto
Caja otra = new Caja();
una.doblar();
System.out.println(una.valor + " " + otra.valor);   // 20 10
```

- `class` declara la clase. Su nombre empieza por mayúscula: `public class Coche {}`.
- `new` crea una **instancia** y devuelve una referencia a ella.
- `this` es el objeto sobre el que se llamó al método. En `una.doblar()`, `this` es `una`.

## La variable no es el objeto

La variable guarda la dirección, no la casa. Si haces `una = null` y nadie más apuntaba a esa caja, el objeto queda **disponible** para el recolector de basura, que lo eliminará en algún momento. Tú no decides cuándo.

## Los cuatro pilares

**Encapsulación** (esconder los datos), **abstracción** (quedarte con lo importante), **herencia** (reutilizar una clase) y **polimorfismo** (una orden, varias respuestas). Los verás uno a uno en este camino.

**Qué cedes:** una clase por cada idea ordena el programa, pero añade archivos y saltos. Para un cálculo de tres líneas basta un método.
