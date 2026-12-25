Escribe las pruebas de un confirmador que cumple esto:

- Cobra en el banco **una vez**, a ese cliente y por ese total.
- Si el banco **acepta**: manda un correo a ese cliente y devuelve `true`.
- Si el banco **rechaza**: no manda ningún correo y devuelve `false`.

`banco` y `correo` son dobles de Mockito y ya están preparados, igual que `confirmador`.

El taller pasará tus pruebas contra un confirmador correcto y contra **siete con un fallo**. El texto del correo no está en las reglas: no lo compruebes.
