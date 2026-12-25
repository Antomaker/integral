**Dos trabajos distintos.** Las reglas que se ven en la petición van en los `record`. Las excepciones de la tienda van en `Errores`. Empieza por las reglas.
---
**Si has puesto las reglas y sigue aceptándolo todo**, nadie las está mirando. Falta una marca en el parámetro del controlador.

**Si acepta una línea con cantidad 0**, falta la misma marca en otro sitio: dentro de la lista.
---
**`Errores`** necesita un método por cada fila de la tabla, cada uno con su `@ExceptionHandler`.

Si un JSON mal escrito da `500`, tu última fila se lo está quedando. Deja que Spring conteste a los fallos de HTTP extendiendo su clase.
---
**Casi el código.**

- `record PedidoNuevo(@NotNull Long clienteId, @NotEmpty List<@Valid LineaNueva> lineas)`
- `crear(@Valid @RequestBody PedidoNuevo pedido)`
- `class Errores extends ResponseEntityExceptionHandler`
- `return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());`
