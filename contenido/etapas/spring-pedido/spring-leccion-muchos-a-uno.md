Ana tiene muchos pedidos. Cada pedido es de un solo cliente. Visto desde el pedido: **muchos a uno**.

```java
@Entity
@Table(name = "pedidos")
public class Pedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cliente_id")
    private Cliente cliente;
}
```

El campo es un `Cliente`, no un `Long clienteId`. Pieza a pieza:

- **`@ManyToOne`**: muchos de estos apuntan a uno de aquellos.
- **`@JoinColumn(name = "cliente_id")`**: la columna que guarda el número. Es tu clave foránea.
- **`optional = false`**: no hay pedido sin cliente. En la tabla, `not null`.
- **`fetch = FetchType.LAZY`**: no traigas al cliente hasta que alguien lo pida. Lo verás dentro de dos lecciones; de momento, escríbelo siempre.

{{paso 1}}

## Quién manda en la relación

La clave foránea está en la tabla `pedidos`, así que manda el lado del pedido. Para cambiar de quién es un pedido cambias **este campo**, no una lista del cliente.

Y no hace falta que `Cliente` sepa nada de sus pedidos. Si nadie lo necesita, no lo escribas: se pueden buscar desde el repositorio.

## Lo que cedes

`cliente` ya no es un dato del pedido: es una puerta a otra tabla. Cruzarla puede costar una consulta, y fuera de una transacción puede fallar.
