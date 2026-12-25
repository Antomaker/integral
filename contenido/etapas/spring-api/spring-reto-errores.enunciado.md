`POST /pedidos` funciona cuando todo va bien. Haz que conteste lo correcto cuando no.

**En la puerta**, sin llamar a la tienda, contesta `400` si:

- falta `clienteId`;
- no hay ninguna línea;
- a una línea le falta `productoId` o su `cantidad` es menor que 1;
- el JSON está mal escrito.

**Lo que lanza la tienda** se traduce en `Errores`:

| Lanza | Responde | `detail` |
|---|---|---|
| `NoExiste` | `404` | el mensaje de la excepción |
| `SinExistencias` | `409` | el mensaje de la excepción |
| cualquier otra cosa | `500` | «Error interno», **sin** el mensaje original |

Los tres salen como `ProblemDetail`.
