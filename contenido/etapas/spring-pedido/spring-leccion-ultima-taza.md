Queda una taza. Ana y Luis pulsan «Comprar» a la vez. Cada uno tiene su transacción, y este código dentro:

```java
Producto taza = productos.findById(id).orElseThrow();
if (taza.existencias() < cantidad) {
    throw new SinExistencias(taza.nombre());
}
// … y después, restar
```

Los dos leen «queda 1». Los dos pasan el `if`. Los dos restan. Has vendido dos tazas y las existencias valen **−1**. La transacción no lo ha impedido: cada una, por separado, era correcta.

El hueco está entre **mirar** y **tocar**.

## Mirar y tocar en la misma orden

La condición se pone dentro del `update`. En Spring Data:

```java
interface Productos extends JpaRepository<Producto, Long> {

    @Modifying
    @Query("""
        update Producto p set p.existencias = p.existencias - :cantidad
        where p.id = :id and p.existencias >= :cantidad
        """)
    int descontar(@Param("id") Long id, @Param("cantidad") int cantidad);
}
```

- **`@Modifying`**: esta consulta cambia datos, no lee.
- **`:id` y `@Param("id")`**: el hueco y el valor que lo rellena. Nunca se pega el valor al texto.
- **Devuelve un `int`**: cuántas filas ha cambiado. `1`, había bastante. `0`, no había.

La base pone las dos órdenes en fila. Quien llega segundo vuelve a comprobar la condición y recibe un `0`.

```java
if (productos.descontar(id, cantidad) == 0) {
    throw new SinExistencias(nombre);
}
```

Un `0` **no es un error**: si no lo miras, sigues adelante como si hubieras vendido.

## La otra forma: `@Version`

Un campo `@Version private int version;` hace que Hibernate compruebe, al guardar, que nadie cambió la fila desde que la leíste. Si alguien lo hizo, falla y repites la operación. Va bien cuando los choques son raros y el cambio es más complejo que una resta.

## Lo que cedes

`@Modifying` escribe directo en la tabla. Si ya tenías ese producto leído, **tu objeto sigue con el número viejo**: no te fíes de `taza.existencias()` después. Con `@Version`, a cambio, hay que escribir los reintentos. Y `descontar` necesita una transacción abierta: sin ella lanza `TransactionRequiredException`.
