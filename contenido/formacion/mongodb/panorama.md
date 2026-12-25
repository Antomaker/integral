MongoDB guarda **documentos**, no filas. Un documento se parece a un objeto de tu programa: tiene campos, listas y otros objetos dentro.

```js
db.productos.insertOne({
  nombre: "Taza",
  precio: 9.5,
  tallas: ["S", "L"],
  fabricante: { nombre: "Barro", pais: "ES" }
})
```

## El vocabulario

De mayor a menor: **clúster → base de datos → colección → documento**.

| En SQL | En MongoDB |
|---|---|
| Tabla | Colección |
| Fila | Documento |
| Columna | Campo |

El **documento** es la unidad mínima, y dos de la misma colección pueden tener campos distintos: el esquema es **flexible**. Por dentro se guardan en **BSON**, un JSON binario con más tipos, como fechas y decimales.

Todos llevan `_id`. Si no lo das, se crea un `ObjectId`.

## Crecer y aguantar

Es un sistema **distribuido**: los datos viven en varias máquinas. Hay dos razones, y no se deben mezclar:

- **Replicación**: copias de lo mismo, para seguir si una cae. Da **disponibilidad**.
- **Sharding**: cada máquina guarda una parte, porque en una no caben. Da **capacidad**.

Además trae búsqueda de texto (*MongoDB Search*) y por significado (*Vector Search*), la que usa un asistente de IA para encontrar respuestas parecidas aunque no compartan palabras.

**Qué cedes:** que el esquema sea flexible no significa que no exista. Si la base no lo vigila, lo vigila tu código, o nadie.
