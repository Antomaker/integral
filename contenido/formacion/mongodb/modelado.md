En SQL preguntas «¿qué datos tengo?». En MongoDB, «¿**cómo los voy a leer**?». La regla es una: lo que se lee junto, se guarda junto.

## Embeber o referenciar

```js
// Embeber: la dirección va dentro
{ _id: 1, nombre: "Ana", direccion: { calle: "Mayor 3", ciudad: "Cali" } }

// Referenciar: la tarea guarda el id de su proyecto
{ _id: 90, titulo: "Pintar", projectId: 7 }
```

**Embeber** (*embedding*) trae todo en una sola lectura. Conviene si son pocos y se leen con su dueño: un país y su mayor ciudad.

**Referenciar** conviene si la lista puede crecer sin límite, o si el dato tiene vida propia. Un documento tiene un tope de 16 MB, y mucho antes ya va lento. Por eso las tareas de un proyecto van en su colección, con `projectId`.

En un **muchos a muchos**, como películas y actores: dos colecciones, y la referencia en el lado que más consultas.

## Mira la carga antes de decidir

200 lecturas por segundo y 5 escrituras es una carga **de lectura**: compensa duplicar algo para leerlo de una vez.

## Reglas en la colección

La validación es **opcional** y se pone por colección, con `$jsonSchema`:

```js
db.createCollection("resenas", { validator: { $jsonSchema: {
  required: ["username", "rating"],
  properties: {
    rating: { bsonType: "int", minimum: 0, maximum: 5 },
    comments: { bsonType: "array", maxItems: 3 }
  }
}}})
```

`properties` comprueba el campo **si está**. Que esté lo exige `required`: sin él, una reseña vacía pasa.

**Qué cedes:** si duplicas un dato, al cambiar hay que actualizar todas las copias.
