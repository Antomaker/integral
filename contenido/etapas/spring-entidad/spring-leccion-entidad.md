Puedes escribir tú cada `insert` y cada `select`, o dejar que lo haga un **ORM**: un traductor entre objetos y filas. En Spring hay tres nombres que conviene separar:

- **JPA** es el contrato: las anotaciones y lo que significan.
- **Hibernate** es quien lo cumple. Escribe el SQL.
- **Spring Data JPA** va encima y te ahorra el código repetido.

## La clase dice cómo es su tabla

A la izquierda, lo que ya sabes escribir en SQL. A la derecha, lo mismo en la clase:

| En la tabla | En la clase |
|---|---|
| `create table cupones` | `@Entity` y `@Table(name = "cupones")` |
| `primary key` | `@Id` |
| `generated always as identity` | `@GeneratedValue(strategy = GenerationType.IDENTITY)` |
| `not null` | `@Column(nullable = false)` |
| `numeric(10, 2)` | `@Column(precision = 10, scale = 2)` |
| `unique` | `@Column(unique = true)` |

Las opciones de `@Column` se juntan en una sola: `@Column(nullable = false, precision = 10, scale = 2)`.

```java
import jakarta.persistence.*;

@Entity
@Table(name = "cupones")
public class Cupon {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private int porcentaje;
}
```

Cada anotación va **justo encima** de lo que describe.

{{paso 1}}

## Por qué `Long` y no `long`

El `id` lo pone la base al guardar. Hasta entonces no hay ninguno, y eso se dice con `null`. Un `long` no puede ser `null`: valdría 0.

## Lo que cedes

Las anotaciones describen la tabla, pero **no traen tus `check`**. Esa regla hay que seguir escribiéndola en SQL.
