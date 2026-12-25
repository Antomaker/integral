Publica el catálogo. `Catalogo` ya sabe buscar y guardar; tú escribes la puerta.

| Petición | Respuesta |
|---|---|
| `GET /productos` | `200` y todos los productos |
| `GET /productos?texto=Pla` | `200` y los que llevan «Pla» en el nombre |
| `GET /productos/1` | `200` y ese producto, o `404` si no existe |
| `POST /productos` con `nombre` y `precio` | `201`, la cabecera `Location` con `/productos/` y su id, y el producto creado |

Cada producto sale con `id`, `nombre` y `precio`. El `coste` es secreto: **no aparece en ninguna respuesta**.

No cambies `Producto` ni `Catalogo`. El taller hará peticiones HTTP a tu controlador.
