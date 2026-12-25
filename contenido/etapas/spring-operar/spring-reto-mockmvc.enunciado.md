Escribe las pruebas de `/productos`, vista desde fuera:

- `GET /productos/1` contesta `200` y trae el `nombre`, que es `Taza`.
- No enseña el `coste`: es lo que le cuesta a la tienda.
- `GET /productos/999` contesta `404`.
- `POST /productos` con `{"nombre":"Vaso","precio":4.5}` contesta `201` y lleva `/productos/3` en la cabecera `Location`.
- Con un precio negativo contesta `400`.

El taller pasará tus pruebas contra un controlador correcto y contra **seis con un fallo**. Con el correcto no puede fallar ninguna.

`web` ya está preparada. Cada prueba empieza de cero.
