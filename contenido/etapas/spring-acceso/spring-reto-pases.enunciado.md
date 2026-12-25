`emitir` ya crea tokens firmados que valen 15 minutos. Escribe **`leer`**: dice de quién es un token, o nada.

Devuelve la `Sesion` solo si:

- el token tiene sus tres partes;
- la firma es la que sale al firmar aquí las dos primeras;
- no ha caducado: `ahora` es **menor** que `exp`.

En cualquier otro caso, `Optional.empty()`. Un token mal escrito **no lanza** ninguna excepción.

`firmar`, `iguales` y `abrir` ya están hechos. En los datos, `sub` es el usuario y `rol`, su rol.
