**Pasa las cuatro preguntas, en orden:** ¿quién abre la transacción?, ¿qué la deshace?, ¿hay hueco entre mirar y tocar?, ¿alguien mira el resultado?

Prueba tu código después de cada respuesta. El primer fallo, `TransactionRequiredException`, es la primera pregunta.
---
**Qué la deshace.** Mira de quién hereda `SinExistencias`. Con esa clase, Spring confirma lo que ya se había hecho. Al cambiarla, el `throws` de `confirmar` sobra.
---
**El hueco.** Entre el `if` y `descontar` puede colarse otro cliente. La condición tiene que ir en la misma orden que resta: en el `where` de la consulta, con un `and`.
---
**Casi el código.**

- En la consulta: `… where p.id = :id and p.existencias >= :cantidad`.
- `descontar` devuelve 1 o 0. El `if` deja de preguntar a `producto.existencias()` y pregunta a lo que devuelve `descontar`.
- No hace falta devolver nada a mano: basta con lanzar.
