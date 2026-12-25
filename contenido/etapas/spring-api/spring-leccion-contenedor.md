En «Recibir, no crear» pasaste las piezas por el constructor y quedó una pregunta: ¿quién las construye y las reparte?

En Spring, el **contenedor**. Al arrancar hace tres cosas:

1. Busca tus clases marcadas.
2. Crea **un objeto** de cada una.
3. Mira qué pide cada constructor y se lo da.

```java
@Service
public class Tienda {
    private final Productos productos;

    public Tienda(Productos productos) {
        this.productos = productos;
    }
}
```

Nadie escribe `new Tienda(…)`. A cada objeto que gestiona el contenedor se le llama **bean**.

{{paso 1}}

## Cómo se marca

| Marca | Para |
|---|---|
| `@RestController` | atender HTTP |
| `@Service` | reglas de la tienda |
| `@Component` | cualquier otra pieza |
| `@Bean` en una clase `@Configuration` | objetos de bibliotecas ajenas, que no puedes marcar |

Las tres primeras registran un bean de la misma forma. El nombre dice para qué es.

A este cambio de manos, que sea el contenedor quien construya y no tú, se le llama **inversión de control**.

## Uno para todos

El contenedor crea **un** objeto por clase y lo comparte entre todas las peticiones, que llegan a la vez. Por eso un servicio no guarda datos de nadie en sus campos:

```java
@Service
public class Tienda {
    private String clienteActual;   // mal: Ana y Luis escriben aquí a la vez
}
```

Los campos, para piezas. Los datos de cada petición, en parámetros y variables.

## Dos candidatos

Si el constructor pide un `Catalogo` y hay dos clases que lo implementan, Spring no adivina: se niega a arrancar con `NoUniqueBeanDefinitionException`. Marca una con `@Primary` y será la que use.

## Lo que cedes

Las conexiones ya no se ven en el código: están en el arranque. Un error de montaje que antes daba el compilador, ahora aparece al encender. Es pronto, pero no tanto.
