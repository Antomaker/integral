**Empieza por lo que cruza la puerta.** Dos `record`: lo que entra al crear y lo que sale siempre. Compara los campos con los de `Producto`: ¿cuáles sobran en cada uno?

Después, haz que funcione una sola ruta y prueba.
---
**Si todo da `404`**, faltan marcas. La clase necesita dos, y cada método, la suya.

**Si `GET /productos` da `400`**, el parámetro `texto` es obligatorio. Se arregla con un valor por defecto.
---
**Escribe un método privado que convierta** un `Producto` en lo que enseñas. Lo usarás en las tres rutas.

`Catalogo.buscar` devuelve un `Optional`: pregunta si está vacío antes de sacar lo que lleva.
---
**Casi el código.**

- `@RestController` y `@RequestMapping("/productos")` en la clase
- `@GetMapping` con `@RequestParam(defaultValue = "") String texto`
- `@GetMapping("/{id}")` con `@PathVariable Long id`, y `ResponseEntity.notFound().build()` si no está
- `@PostMapping` con `@RequestBody`, y `ResponseEntity.created(URI.create(…)).body(…)`
