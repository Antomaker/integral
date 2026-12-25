«Receta rápida con pollo» no es un filtro. El usuario quiere lo **más parecido, ordenado**. Para eso está *MongoDB Search*, construido sobre **Apache Lucene**, sin montar otro servicio aparte.

## Dos pasos

1. Crear un **índice de búsqueda** en la colección.
2. Usar la etapa `$search`, que va la **primera** de la agregación.

```js
db.libros.aggregate([
  { $search: { compound: { must: [
    { text: { query: "mar", path: ["title", "description"] } },
    { range: { path: "publicationDate", gte: ISODate("2010-01-01"), lt: ISODate("2021-01-01") } }
  ] } } },
  { $limit: 10 }
])
```

`compound` combina condiciones: `must` obliga, `should` suma puntos, `mustNot` excluye y `filter` obliga sin puntuar. Los resultados llegan ordenados por **relevancia**.

## Qué se indexa

- **Dinámico**: todos los campos compatibles. Bien si el esquema cambia a menudo.
- **Estático**: solo los que dices. Índice más pequeño y rápido si el esquema es estable.

Un subdocumento se declara con su tipo:

```json
{ "product": { "type": "document", "fields": {
    "name": { "type": "string" }, "price": { "type": "number" } } } }
```

Antes de empezar, decide **qué campos** se buscan y **cómo de exacta** debe ser la coincidencia. Es lo que más cambia el tamaño y la calidad.

Para buscar por **significado**, con vectores, la etapa es `$vectorSearch`.

**Qué cedes:** el índice de búsqueda ocupa espacio y se actualiza un instante después de escribir. Un documento recién guardado puede tardar un momento en aparecer.
