Crea la tabla `productos` para que PostgreSQL rechace lo mismo que rechazaba tu constructor.

| Columna | Regla |
|---|---|
| `id` | se numera sola e identifica la fila |
| `nombre` | texto, obligatorio y **no vacío** |
| `precio` | número con dos decimales, obligatorio y nunca negativo |

Pista: `id int generated always as identity primary key` numera las filas por ti. El taller intentará guardar productos válidos e inválidos y mirará cuáles entran.
