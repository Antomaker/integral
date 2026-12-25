Un encargo parecido al tuyo, de principio a fin. Una biblioteca.

> Publica los libros. `GET /libros` los lista, y con `?autor=` filtra. `GET /libros/{id}` devuelve uno, o `404`. `POST /libros` crea y contesta `201` con su dirección. El campo `notasInternas` no debe salir nunca.

## Paso 1. ¿Qué cruza la puerta?

Antes del controlador, los dos `record`. Uno para entrar y otro para salir:

```java
record LibroNuevo(String titulo, String autor) {}
record LibroVisto(Long id, String titulo, String autor) {}
```

`notasInternas` no está en ninguno. Ya no puede salir.

## Paso 2. La clase y lo que necesita

```java
@RestController
@RequestMapping("/libros")
public class LibrosController {
    private final Biblioteca biblioteca;

    public LibrosController(Biblioteca biblioteca) {
        this.biblioteca = biblioteca;
    }

    private LibroVisto ver(Libro libro) {
        return new LibroVisto(libro.id(), libro.titulo(), libro.autor());
    }
```

## Paso 3. Listar

El filtro es opcional: lleva `defaultValue`. Y cada libro pasa por `ver`:

```java
    @GetMapping
    public List<LibroVisto> listar(@RequestParam(defaultValue = "") String autor) {
        List<LibroVisto> vistos = new ArrayList<>();
        for (Libro libro : biblioteca.deAutor(autor)) {
            vistos.add(ver(libro));
        }
        return vistos;
    }
```

Una lista vacía es un `200` con `[]`. No es un `404`: la lista existe, y no tiene nada.

## Paso 4. Uno

```java
    @GetMapping("/{id}")
    public ResponseEntity<LibroVisto> uno(@PathVariable Long id) {
        Optional<Libro> encontrado = biblioteca.buscar(id);
        if (encontrado.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(ver(encontrado.get()));
    }
```

## Paso 5. Crear

```java
    @PostMapping
    public ResponseEntity<LibroVisto> crear(@RequestBody LibroNuevo nuevo) {
        Libro creado = biblioteca.guardar(nuevo.titulo(), nuevo.autor());
        return ResponseEntity.created(URI.create("/libros/" + creado.id())).body(ver(creado));
    }
}
```

## Paso 6. Los olvidos que no dan error

- Sin `@RestController`, o sin `@GetMapping`, la ruta no existe y todo contesta `404`. El código compila.
- Sin `@RequestBody`, el `record` llega con sus textos a `null`: nadie ha leído el cuerpo.
- Devolver `Libro` en vez de `LibroVisto` funciona… y enseña las notas.
