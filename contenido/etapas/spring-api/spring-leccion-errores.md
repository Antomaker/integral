El servicio lanza `NoExiste` o `SinExistencias`. ¿Qué recibe el cliente? Si nadie lo atrapa, un `500`: «ha fallado el servidor». Y es mentira: ha pedido algo que no hay.

Podrías poner un `try` en cada método del controlador. Serían veinte iguales. Se hace **en un solo sitio**:

```java
@RestControllerAdvice
class Errores extends ResponseEntityExceptionHandler {

    @ExceptionHandler(NoExiste.class)
    ProblemDetail noExiste(NoExiste e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }
}
```

- `@RestControllerAdvice`: escucha a **todos** los controladores.
- `@ExceptionHandler(NoExiste.class)`: qué hacer cuando sale esa excepción.
- `ProblemDetail`: un cuerpo de error con forma estándar, la misma para todos.

```json
{ "status": 404, "title": "Not Found", "detail": "No existe el libro 99", … }
```

{{paso 5}}

## Cada fallo, su código

| Fallo | Código | De quién es |
|---|---|---|
| Los datos no valen | `400` | de quien llama |
| No existe | `404` | de quien llama |
| Choca con cómo están las cosas ahora, como no quedar existencias | `409 Conflict` | de nadie: quizá luego sí |
| Cualquier otra cosa | `500` | **tuyo** |

## La red del final

Lo que no previste también necesita respuesta, y aquí hay que callar:

```java
    @ExceptionHandler(Exception.class)
    ProblemDetail inesperado(Exception e) {
        log.error("Fallo inesperado", e);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Error interno");
    }
```

El mensaje de verdad puede llevar el nombre de tus tablas o la dirección de tu base. Eso va a **tu registro**, no al cliente.

## Por qué `extends ResponseEntityExceptionHandler`

Esa clase de Spring ya sabe contestar a los fallos de HTTP: JSON mal escrito, datos que no pasan `@Valid`, un método que no existe.

Sin ella, tu red del final los atraparía **todos**, y un JSON mal escrito contestaría `500`. Le estarías diciendo al cliente que el fallo es tuyo.

## Lo que cedes

El cliente recibe menos detalles de los que tú tienes. El `400` por defecto, por ejemplo, no dice qué campo falla; para añadirlo hay que escribir un poco más. Y al investigar un `500` necesitarás tu registro, porque la respuesta no te ayudará.
