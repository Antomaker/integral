El *driver* es la biblioteca con la que Java habla con MongoDB. Las órdenes son las mismas; cambian las llaves por métodos.

```java
try (MongoClient cliente = MongoClients.create("mongodb://localhost:27017")) {
    MongoCollection<Document> col = cliente.getDatabase("tienda").getCollection("pedidos");

    for (Document d : col.find(Filters.eq("status", "A")).sort(Sorts.descending("total"))) {
        System.out.println(d.toJson());
    }
}
```

`MongoClient` mantiene un grupo de conexiones. Crea **uno solo** y compártelo en toda la aplicación.

## Los ayudantes

| Para | Clase | Ejemplo |
|---|---|---|
| Filtrar | `Filters` | `Filters.eq("status", "A")` |
| Cambiar | `Updates` | `Updates.set("status", "B")` |
| Ordenar | `Sorts` | `Sorts.descending("pop")` |
| Elegir campos | `Projections` | `Projections.excludeId()` |
| Agregar | `Aggregates` y `Accumulators` | `Accumulators.sum("total", 1)` |

## Lo que devuelven

- `find(…).first()` da **`null`** si no hay ninguno. Compruébalo.
- `deleteMany(…).getDeletedCount()` dice cuántos borró.
- `replaceOne(filtro, nuevo)` cambia el documento **entero**; `updateOne`, solo lo que digas.
- `findOneAndUpdate` devuelve el documento **de antes**. Para el de después: `new FindOneAndUpdateOptions().returnDocument(ReturnDocument.AFTER)`.
- `col.aggregate(pipeline)` recibe la lista de etapas y se recorre igual que `find`.

## Varias operaciones, todo o nada

```java
try (ClientSession sesion = cliente.startSession()) {
    sesion.withTransaction(() -> {
        pedidos.insertOne(sesion, pedido);
        stock.updateOne(sesion, filtro, Updates.inc("unidades", -1));
        return null;
    });
}
```

Pasa `sesion` a **cada** operación: la que olvides queda fuera de la transacción, sin avisar.

**Qué cedes:** con `Document` escribes los nombres de los campos como texto y el compilador no te corrige una errata. El *driver* no está en el taller: estos ejemplos son para leerlos.
