Ya tienes una clase que se protege y un lugar donde guardarla. Falta que alguien **pida** ese producto desde su navegador.

## Una conversación

La web funciona por turnos. El cliente envía una **petición**, el servidor devuelve una **respuesta**, y las dos se escriben en un mismo idioma: **HTTP**.

```http
GET /productos HTTP/1.1
Host: tienda.example
Accept: application/json
```

- `GET` es el **método**: qué quieres hacer.
- `/productos` es la **ruta**: sobre qué.
- Lo demás son **cabeceras**: datos sobre la petición.

| Método | Para qué | En SQL sería |
|---|---|---|
| `GET` | leer | `select` |
| `POST` | crear | `insert` |
| `PUT` | reemplazar entero | `update` |
| `PATCH` | cambiar una parte | `update` |
| `DELETE` | borrar | `delete` |

## La respuesta

```http
HTTP/1.1 200 OK
Content-Type: application/json

[{ "id": 1, "nombre": "Taza", "precio": 19.90 }]
```

Empieza por un **código de estado**. La primera cifra dice cómo ha ido:

- **2xx**, bien: `200 OK`, `201 Created`.
- **4xx**, el problema está en lo que pidió el cliente: `400 Bad Request`, `404 Not Found`.
- **5xx**, ha fallado el servidor: `500 Internal Server Error`.

Después va el **cuerpo**, aquí en **JSON**. Se parece a los documentos de MongoDB, con los nombres de los campos siempre entre comillas.
