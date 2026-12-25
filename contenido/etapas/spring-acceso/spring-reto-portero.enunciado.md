Escribe el filtro que protege la tienda.

| Petición | Quién pasa |
|---|---|
| `GET` a `/productos…` | cualquiera |
| cualquiera que empiece por `/admin/` | solo el rol `ADMIN` |
| **todas las demás** | quien traiga un token que vale |

- El token viene en la cabecera `Authorization`, detrás de `Bearer ` (con su espacio).
- Sin token, o con uno que no vale: `401`.
- Con un token que vale y sin el rol: `403`.
- A quien pasa con token, apúntale su número en el atributo `usuario`.

Lo que se corta **no llega** al controlador.
