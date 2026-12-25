Ahora al revés: **un** pedido tiene **muchas** líneas. Cada línea es otra entidad que apunta a su pedido y a su producto, con dos `@ManyToOne` como el que ya conoces. Lo nuevo está en el pedido:

```java
@OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
private List<Linea> lineas = new ArrayList<>();
```

- **`mappedBy = "pedido"`**: «la columna no está aquí; la lleva el campo `pedido` de `Linea`». Sin esto, Hibernate crea una tabla intermedia que nadie ha pedido.
- **`cascade = CascadeType.ALL`**: lo que le pase al pedido, les pasa a sus líneas. Guardas el pedido y se guardan todas.

{{paso 2}}

## Las líneas se añaden por un solo sitio

Cada línea tiene que saber de qué pedido es, y el pedido tiene que tenerla en su lista. Son **dos lados** y es fácil olvidar uno. Se arregla con un método:

```java
public void agregar(Producto producto, int cantidad) {
    lineas.add(new Linea(this, producto, cantidad));
}
```

`this` es el propio pedido. Nadie más crea líneas, así que nadie puede dejarlas a medias.

## El precio de aquel día

`Linea` copia el precio al nacer, por lo mismo que la tabla `lineas` tenía su columna `precio`: si mañana la taza sube, este pedido no cambia.

```java
this.precio = producto.precio();
```

## ¿Y la clave de la línea?

En SQL usaste una clave compuesta: `(pedido_id, producto_id)`. JPA también sabe hacerlo, con una clase más solo para la clave. Aquí la línea lleva **su propio `id`**: menos código, a cambio de que la base ya no impide dos líneas de la misma taza. Para eso haría falta añadir `unique (pedido_id, producto_id)`.

## Lo que cedes

`CascadeType.ALL` incluye borrar: si borras el pedido, sus líneas se van con él. Con las líneas es lo correcto. En `cliente` sería un desastre: borrar un pedido intentaría borrar a Ana. **En un `@ManyToOne` no se pone cascada de borrado.**
