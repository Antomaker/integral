JPA traduce entre objetos y tablas. Escribes clases; Hibernate escribe el SQL.

```java
@Entity
class Compra {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;
}
```

`@ManyToOne` es una **clave foránea**: crea la columna `usuario_id` en la tabla de compras. Muchas compras, un usuario.

## ¿Cuándo se carga el usuario?

- `EAGER`: siempre, lo uses o no. **Es lo que hace `@ManyToOne` si no dices nada**, y ahí está la trampa.
- `LAZY`: cuando lo pidas. Ponlo tú.

## El asesino silencioso: N+1

```java
for (Compra c : repositorio.findAll()) {          // 1 consulta
    System.out.println(c.getUsuario().getNombre());   // y 1 más por cada usuario distinto
}
```

Con 500 compras de 500 usuarios son **501 consultas**. En tu equipo, con diez filas, no se nota.

Se arregla pidiéndolo todo junto:

```java
@Query("select c from Compra c join fetch c.usuario")
List<Compra> conUsuario();
```

Activa el registro del SQL mientras desarrollas. Es la única forma de verlo venir.

**Qué cedes:** JPA te ahorra escribir SQL, no saberlo. Cuando algo va lento, hay que leer lo que ha generado.
