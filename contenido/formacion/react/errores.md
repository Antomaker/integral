Con el nombre vacío y un precio negativo, `@Valid` rechaza la petición. Esto es lo que contesta Spring Boot si no haces nada:

```json
{ "timestamp": "…", "status": 400, "error": "Bad Request", "path": "/api/productos" }
```

Con eso no puedes decir **qué campo** está mal. Hay que añadirlo en el `@RestControllerAdvice`, que hereda de `ResponseEntityExceptionHandler`:

```java
@Override
protected ResponseEntity<Object> handleMethodArgumentNotValid(
        MethodArgumentNotValidException e, HttpHeaders cabeceras, HttpStatusCode estado, WebRequest peticion) {
    Map<String, String> campos = new LinkedHashMap<>();
    e.getBindingResult().getFieldErrors().forEach(f -> campos.putIfAbsent(f.getField(), f.getDefaultMessage()));
    ProblemDetail cuerpo = e.getBody();
    cuerpo.setProperty("campos", campos);
    return handleExceptionInternal(e, cuerpo, cabeceras, estado, peticion);
}
```

```json
{ "status": 400, "title": "Bad Request", "detail": "Invalid request content.",
  "campos": { "nombre": "Escribe un nombre", "precio": "El precio debe ser mayor que cero" } }
```

## Leerlo en React

```ts
type ErrorDeApi = { estado: number; mensaje: string; campos: Record<string, string> };

const problema = await respuesta.json().catch(() => ({}));
const error: ErrorDeApi = {
  estado: respuesta.status,
  mensaje: problema.detail ?? 'No se pudo guardar',
  campos: problema.campos ?? {},
};
```

El `catch` importa: un 401 o un 502 pueden llegar **sin cuerpo**, y `json()` falla.

```tsx
<label>Nombre <input value={nombre} onChange={…} /></label>
{error?.campos.nombre && <p role="alert">{error.campos.nombre}</p>}
```

## Cada error, en su sitio

| Llega | Qué enseñar |
|---|---|
| 400 con `campos` | El mensaje junto a cada campo |
| 409, «Ya existe Teclado» | El `detail`, sobre el botón |
| 401 | Volver a entrar |
| 500 | «Algo ha fallado», sin detalles técnicos |
| `fetch` lanza `TypeError` | «No hay conexión con el servidor» |

El último no es una respuesta: el servidor no contestó, o CORS la bloqueó. Y nunca borres lo que la persona había escrito.

**Qué cedes:** `campos` es un acuerdo tuyo, no parte del estándar. Tiene que estar igual en Java y en TypeScript.

**En la entrevista:** «¿Cómo muestras errores de validación del servidor?» «La API devuelve un `ProblemDetail` con un mapa de campo a mensaje, y el formulario pinta cada uno junto al suyo».
