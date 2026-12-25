El catálogo tiene 3.000 productos. La API hará tres búsquedas:

```js
// Los 10 más baratos de una categoría
db.productos.find({ categoria: "hogar" }).sort({ precio: 1 }).limit(10)

// Un producto por su código
db.productos.find({ codigo: "P7" })

// Los que tienen una talla
db.productos.find({ tallas: "XL" })
```

- Crea los índices para que cada una lea **solo los documentos que devuelve**, sin ordenar.
- Dos productos no pueden tener el mismo `codigo`.
- Tres índices como máximo, además del de `_id`.

El taller comparará cuántos documentos lee y cuántos devuelve cada búsqueda.
