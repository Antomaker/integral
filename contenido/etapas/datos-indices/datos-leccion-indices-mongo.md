MongoDB usa el mismo tipo de índice. Cambian las palabras:

```js
db.entradas.createIndex({ pelicula: 1 })
```

El `1` es orden ascendente; `-1`, descendente. Con varias claves se aplica la regla que ya conoces, **primero lo que igualas, después lo que ordenas**:

```js
db.entradas.createIndex({ pelicula: 1, fecha: -1 })

db.entradas.find({ pelicula: "Alien" }).sort({ fecha: -1 }).limit(5)
```

Y si un valor no se puede repetir:

```js
db.entradas.createIndex({ codigo: 1 }, { unique: true })
```

`_id` ya viene con el suyo.

## Preguntar el camino

```js
db.entradas.find({ pelicula: "Alien" }).explain("executionStats")
```

La respuesta es larga. Busca tres cosas:

| Campo | Qué dice |
|---|---|
| `stage` | `COLLSCAN` recorre toda la colección; `IXSCAN` va por un índice; `SORT` ha tenido que ordenar |
| `nReturned` | documentos devueltos |
| `totalDocsExamined` | documentos leídos |

Los dos últimos deberían parecerse. Comprobado con 3.000 productos, pidiendo los 10 más baratos de una categoría:

| Índice | Leídos | Plan |
|---|---|---|
| ninguno | 3.000 | `COLLSCAN` y `SORT` |
| `{ categoria: 1 }` | 1.000 | `IXSCAN` y `SORT` |
| `{ categoria: 1, precio: 1 }` | 10 | `IXSCAN` |

## Índices sobre un array

Aquí hay algo que una tabla no hace sola. Si `tallas` es `["S", "M", "L"]`, un índice sobre `tallas` guarda **una entrada por cada talla**, y `find({ tallas: "M" })` va directo.

## Lo que cedes

Lo mismo que en PostgreSQL, y algo más: un array de 200 elementos son 200 entradas que mantener por cada documento. Y con `unique`, un campo que **falta** cuenta como un valor: dos documentos sin `codigo` chocan entre sí.
