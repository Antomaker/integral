Para crear, el cliente manda los datos en el **cuerpo** de la petición:

```http
POST /libros
Content-Type: application/json

{ "titulo": "Niebla", "paginas": 208 }
```

`@RequestBody` convierte ese JSON en tu `record`. Casa cada campo **por su nombre**:

```java
public record LibroNuevo(String titulo, int paginas) {}

@PostMapping
public ResponseEntity<LibroVisto> crear(@RequestBody LibroNuevo nuevo) {
    Libro creado = biblioteca.guardar(nuevo.titulo(), nuevo.paginas());
    return ResponseEntity
            .created(URI.create("/libros/" + creado.id()))
            .body(ver(creado));
}
```

La respuesta no es un `200` cualquiera. `created(…)` contesta **`201 Created`** y añade una cabecera, `Location`, con la dirección de lo nuevo:

```http
HTTP/1.1 201 Created
Location: /libros/7

{ "id": 7, "titulo": "Niebla", "paginas": 208 }
```

Así, quien llama sabe dónde está sin tener que adivinar la ruta.

## El código dice la verdad

| Ha pasado | Código | En Java |
|---|---|---|
| Aquí lo tienes | `200` | `ResponseEntity.ok(cuerpo)` |
| Creado | `201` | `ResponseEntity.created(uri).body(cuerpo)` |
| Hecho, y no hay nada que enseñar | `204` | `ResponseEntity.noContent().build()` |
| No existe | `404` | `ResponseEntity.notFound().build()` |

Los programas miran el código, no el texto. Contestar `200` con `{ "error": "no existe" }` engaña a quien te llama: para su programa, todo ha ido bien.

## Delgado

El controlador no calcula precios ni mira existencias. Si tiene un `if` del negocio, ese `if` se ha equivocado de clase: su sitio es el servicio, donde también lo podrá usar un proceso nocturno que no habla HTTP.

## Lo que cedes

`POST` no es idempotente: si el cliente reintenta, crea dos. Ya sabes el remedio, una clave por compra, y tiene que formar parte de lo que pides.
