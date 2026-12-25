El método más corto devuelve la entidad tal cual sale de la base:

```java
@GetMapping("/{id}")
public Producto uno(@PathVariable Long id) { … }
```

```json
{ "id": 1, "nombre": "Taza", "precio": 19.90, "coste": 7.00, "proveedor": "…" }
```

Acabas de publicar cuánto le cuesta la taza a la tienda. Nadie lo decidió: alguien añadió una columna y **salió sola por la puerta**. Con una tabla de clientes habría salido la contraseña.

## Un objeto para cada lado

Se escribe un `record` con **lo que quieres enseñar**, y nada más:

```java
public record ProductoVisto(Long id, String nombre, BigDecimal precio) {}
```

Y se copia de uno a otro:

```java
private ProductoVisto ver(Producto producto) {
    return new ProductoVisto(producto.id(), producto.nombre(), producto.precio());
}
```

Estos objetos, que solo existen para cruzar la puerta, se llaman **DTO** (*Data Transfer Object*).

{{paso 3}}

Para una lista, uno a uno:

```java
List<ProductoVisto> vistos = new ArrayList<>();
for (Producto producto : encontrados) {
    vistos.add(ver(producto));
}
return vistos;
```

## También al entrar

Lo que **llega** tampoco es la entidad. Al crear un producto, quien llama no decide el `id` ni el `coste`:

```java
public record ProductoNuevo(String nombre, BigDecimal precio) {}
```

Si recibieras la entidad entera, podrían mandarte `"coste": 0` y se guardaría.

## Lo que ganas

Por dentro puedes cambiar el nombre de una columna o partir una tabla. Mientras `ProductoVisto` sea igual, nadie de fuera se entera.

## Lo que cedes

Más clases casi iguales y código que solo copia. En un programa que usas tú solo, quizá no compense. En cuanto hay alguien al otro lado, sí.
