El navegador pide, el servidor responde. Siempre en ese orden, y cada petición llega sin recordar la anterior.

```http
POST /api/productos HTTP/1.1
Content-Type: application/json

{"nombre": "Taza", "precio": 9.5}
```

El cuerpo es **JSON**: un objeto con pares clave-valor.

## El método dice la intención

| Método | Para | ¿Repetirlo cambia algo? |
|---|---|---|
| `GET` | Leer | No |
| `POST` | Crear | Sí: crea otro |
| `PUT` | Reemplazar entero | No: queda igual |
| `PATCH` | Cambiar una parte | Depende |
| `DELETE` | Borrar | No: sigue borrado |

Que repetir dé lo mismo se llama **idempotente**. Importa cuando la red se corta y no sabes si llegó.

## El código dice cómo fue

- **2xx**, bien: `200` aquí tienes; `201` creado; `204` hecho, sin nada que contar (típico de un `DELETE`).
- **4xx**, el fallo es **tuyo**: `400` mal escrito; `401` no sé quién eres; `403` sé quién eres y no puedes; `404` no existe.
- **5xx**, el fallo es **del servidor**.

Responder siempre `200` con «error» dentro engaña a todo lo que hay en medio: cachés, monitores y clientes.

**Qué cedes:** al no tener memoria, cada petición debe llevar todo lo necesario, también quién eres. A cambio, puede atenderla cualquier servidor.
