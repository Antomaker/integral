Un controlador es una clase con métodos, y cada método tiene su **ruta**:

```java
@RestController
@RequestMapping("/libros")
public class LibrosController {

    @GetMapping("/{id}")
    public Libro uno(@PathVariable Long id) { … }

    @GetMapping
    public List<Libro> listar(@RequestParam(defaultValue = "") String autor) { … }
}
```

- `@RequestMapping("/libros")` es el principio común de todas sus rutas.
- `@GetMapping("/{id}")` atiende `GET /libros/7`.
- Lo que devuelve el método se convierte en **JSON** solo.

{{paso 2}}

## De dónde sale cada dato

| Dato | Dónde viaja | En Java |
|---|---|---|
| **cuál** | en la ruta: `/libros/7` | `@PathVariable Long id` |
| **cómo lo quiero** | detrás de `?`: `/libros?autor=Ruiz` | `@RequestParam String autor` |
| **los datos** | en el cuerpo, en JSON | `@RequestBody` (dos lecciones más adelante) |

Spring convierte el texto al tipo que pides. Si llega `/libros/hola` y pediste un `Long`, contesta `400` sin llamar a tu método.

Un `@RequestParam` es obligatorio: si falta, también es un `400`. Con `defaultValue` deja de serlo.

## Cuando no está

Devolver el objeto a secas siempre contesta `200`. Para elegir el código se devuelve un **`ResponseEntity`**, que lleva código y cuerpo:

```java
@GetMapping("/{id}")
public ResponseEntity<Libro> uno(@PathVariable Long id) {
    Optional<Libro> encontrado = libros.findById(id);
    if (encontrado.isEmpty()) {
        return ResponseEntity.notFound().build();    // 404
    }
    return ResponseEntity.ok(encontrado.get());      // 200 y el libro
}
```

`findById` devuelve un **`Optional`**: una caja que puede venir vacía. Hasta ahora la abrías con `orElseThrow()`. También puedes preguntarle: `isEmpty()` dice si no hay nada, y `get()` saca lo que hay.

## Nombres de rutas

Sustantivos en plural, y el verbo en el método HTTP. `GET /libros/7`, no `GET /verLibro?id=7`. `DELETE /libros/7`, no `POST /borrarLibro`.

## Lo que cedes

Una ruta publicada es una promesa. Cambiar `/libros` por `/obras` cuesta un minuto en tu código y rompe a todos los que ya la usan.
