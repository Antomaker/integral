MongoDB no guarda filas, sino **documentos**: datos con esta forma, casi igual que JSON.

```js
{ codigo: "HOLA10", porcentaje: 10, activo: true }
```

Cada dato es una pareja `campo: valor`, separada por comas y dentro de llaves. El texto lleva comillas; los números y `true` o `false`, no. Los documentos parecidos se agrupan en una **colección**, que se crea sola al guardar el primero.

## Guardar y leer

```js
db.cupones.insertMany([
  { codigo: "HOLA10", porcentaje: 10 },
  { codigo: "VERANO", porcentaje: 20, soloEn: ["tazas", "libros"] }
])

db.cupones.find({ porcentaje: 20 })      // los que cumplen
db.cupones.find({ soloEn: "tazas" })     // los que tienen «tazas» en la lista
```

Los corchetes `[ ]` son una lista. `insertMany` recibe una lista de documentos, con **coma entre uno y otro**. MongoDB añade a cada uno un `_id` único si no lo pones tú.

## Un valor puede ser una lista u otro documento

```js
{
  nombre: "Disco",
  colores: ["negro", "azul"],                 // lista: varios valores del mismo tipo
  ficha: { artista: "Luz Mar", minutos: 41 }  // subdocumento: un dato con partes
}
```

¿Cuál usar? Si dirías «tiene **varios**…», es una lista. Si dirías «tiene **un**… con esto y lo otro», es un subdocumento.

## La forma va con el dato

En la lista de cupones, `VERANO` tiene un campo que `HOLA10` no tiene, y no pasa nada. Cuando un documento no usa un campo, **no se escribe**. Nada de `soloEn: null` ni `soloEn: []` para rellenar. En una tabla habría hecho falta otra columna u otra tabla.

{{paso 3}}

## Lo que cedes

Si no añades validación, la colección también acepta `porcentaje: "mucho"`. MongoDB puede comprobar la forma, pero tienes que pedírselo.
