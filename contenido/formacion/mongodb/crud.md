## Escribir

```js
db.libros.insertOne({ titulo: "Uno", pages: 90 })
db.libros.updateOne({ titulo: "Uno" }, { $set: { pages: 95 } })
db.libros.updateOne({ titulo: "Uno" }, { $inc: { vistas: 1 } })
db.libros.deleteMany({ pages: { $lt: 10 } })
```

- `updateOne` necesita **operadores**. `{ name: "Ana" }` a secas da error.
- `$inc` sobre un campo que no existe lo **crea** con ese valor.
- `$addToSet` añade a una lista solo si no estaba; `$push`, siempre.
- `insertMany` va en orden y **se detiene** en el primer fallo: los anteriores quedan dentro.
- `deleteMany({})` vacía la colección, pero conserva la colección y sus índices.

En `find().limit(3).sort({ age: -1 })`, siempre **ordena antes de cortar**, lo escribas como lo escribas.

## Resumir: la tubería

Una agregación es una serie de **etapas**. Cada una recibe lo que deja la anterior, así que aquí el orden **sí** importa.

```js
db.ventas.aggregate([
  { $match: { fecha: { $gte: ISODate("2025-01-01") } } },   // filtra
  { $group: { _id: "$accountId", total: { $sum: "$amount" } } },
  { $sort: { total: -1 } },
  { $limit: 10 }
])
```

| Etapa | Hace |
|---|---|
| `$match` | Filtra |
| `$group` | Agrupa y calcula |
| `$project` | Elige los campos que salen |
| `$set` | Añade campos y conserva el resto |
| `$unwind` | Un documento por cada elemento de una lista |
| `$lookup` | Une con otra colección, como un `LEFT JOIN` |

Pon `$match` lo antes posible: menos documentos para lo que sigue, y además puede usar un índice. `explain()` te enseña si lo usó y cuánto tardó.

**Qué cedes:** `$lookup` existe, pero si lo necesitas en cada lectura, quizá esos datos debían ir juntos.
