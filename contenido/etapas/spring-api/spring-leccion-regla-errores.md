Otra vez la biblioteca, ahora con clientes que se equivocan.

> `POST /prestamos` recibe un socio y los libros que se lleva, cada uno con sus días. El socio es obligatorio, al menos un libro, y entre 1 y 30 días. Si el socio no existe, `404`. Si un libro ya está prestado, `409`. De lo demás, `500` sin detalles.

## Paso 1. Subraya qué se sabe sin preguntar

«Obligatorio», «al menos uno» y «entre 1 y 30» se ven en la propia petición. Van en los `record`:

```java
record LibroPedido(@NotNull Long libroId, @Min(1) @Max(30) int dias) {}

record PrestamoNuevo(@NotNull Long socioId, @NotEmpty List<@Valid LibroPedido> libros) {}
```

«No existe» y «ya está prestado» exigen mirar la base. Eso lo hace el servicio, que lanza `NoExiste` y `YaPrestado`.

Fíjate en el tipo: `Long`, con mayúscula, puede venir a `null`, y `@NotNull` lo detecta.

## Paso 2. Encender las reglas

```java
@PostMapping
public ResponseEntity<PrestamoVisto> crear(@Valid @RequestBody PrestamoNuevo nuevo) {
    Long id = biblioteca.prestar(nuevo);
    return ResponseEntity.created(URI.create("/prestamos/" + id)).body(new PrestamoVisto(id));
}
```

Dos `@Valid`: uno aquí y otro dentro de la lista.

## Paso 3. Un traductor por excepción

```java
@RestControllerAdvice
class Errores extends ResponseEntityExceptionHandler {

    @ExceptionHandler(NoExiste.class)
    ProblemDetail noExiste(NoExiste e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(YaPrestado.class)
    ProblemDetail yaPrestado(YaPrestado e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail inesperado(Exception e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Error interno");
    }
}
```

Spring elige siempre el **más concreto**: `NoExiste` también es una `Exception`, pero va al suyo. El orden en que los escribas da igual.

## Paso 4. Los casos que lo rompen

- Un préstamo con un libro a **0 días**: ¿da `400`, o falta el `@Valid` de dentro?
- Un JSON cortado a la mitad: ¿da `400`, o falta el `extends`?
- Un fallo cuyo mensaje diga «jdbc:postgresql://…»: ¿aparece en la respuesta?

En los tres la aplicación funciona, y en los tres está mal.
