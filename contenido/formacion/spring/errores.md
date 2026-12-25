Cuando algo falla, el cliente necesita dos cosas: un código correcto y un mensaje que pueda usar. Y tú, que no se entere de tus tripas.

```java
class NoEncontrado extends RuntimeException {
    NoEncontrado(String que) { super(que); }
}

@RestControllerAdvice
class Errores {

    @ExceptionHandler(NoEncontrado.class)
    ProblemDetail noEncontrado(NoEncontrado e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail cualquiera(Exception e) {
        log.error("Fallo sin prever", e);          // el detalle, para ti
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Algo ha fallado");
    }
}
```

- El servicio lanza una excepción **del negocio**. No sabe qué es un 404.
- `@RestControllerAdvice` la traduce **en un solo sitio** para todos los controladores.
- `ProblemDetail` da a todos los errores la misma forma, la del RFC 9457. El cliente escribe un único código para leerlos.

## Lo que no debe salir

En el fallo genérico, al cliente le va una frase neutra. La traza, el SQL o el nombre de una tabla van al **registro** del servidor: fuera, son un mapa para quien quiera entrar.

**Qué cedes:** la respuesta se decide lejos de donde ocurrió el fallo. Nombra bien las excepciones, porque son la única pista.
