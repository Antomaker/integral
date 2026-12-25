Sin índice, MongoDB lee la colección entera para encontrar un documento. Con él, va directa.

```js
db.messages.createIndex({ senderId: 1, status: 1, sentAt: -1 })
```

`1` es ascendente y `-1`, descendente. Con varios campos es un índice **compuesto**, y el orden decide qué consultas sirve: este vale para `senderId`, y para `senderId` con `status`; para buscar solo por `status`, no.

## El orden de los campos: ESR

1. **E**quality: los que comparas con `=`.
2. **S**ort: por los que ordenas.
3. **R**ange: los de `$gt`, `$lt`…

Para `find({ bookOfTheMonth: 1, rating: { $gt: 4.5 } }).sort({ releaseDate: -1 })`, el índice es `{ bookOfTheMonth: 1, releaseDate: -1, rating: 1 }`.

Empezar por un campo con pocos valores distintos puede hacer el índice más pequeño, porque comprime mejor los prefijos repetidos.

## Tipos que conviene conocer

- El de `_id`: único, y existe siempre.
- `{ unique: true }`: rechaza repetidos.
- **Multikey**: se crea solo si el campo es una lista, con una entrada por elemento.
- **TTL**: borra documentos pasado un tiempo. Ideal para sesiones.

Si la consulta se resuelve **solo con el índice**, sin leer documentos, se llama *covered query*. Es lo más rápido que hay.

## ¿Lo está usando?

`explain("executionStats")`. `IXSCAN` es que sí; `COLLSCAN`, que ha leído todo.

**Qué cedes:** cada índice se actualiza en cada escritura y ocupa memoria. Parte de las consultas que de verdad haces. Si tienes muchos y escribir va lento, agrúpalos: uno compuesto suele sustituir a varios.
