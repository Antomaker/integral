En una tabla, cada celda guarda un solo valor y lo demás se reparte en otras tablas. En MongoDB **eliges tú** qué va junto:

```js
// Embebido: las tallas viajan dentro del producto
{ nombre: "Camiseta", tallas: ["S", "M", "L"] }

// Referenciado: el producto guarda el id y la marca vive en su colección
{ nombre: "Camiseta", marcaId: 7 }
```

- **Embeber** conviene si los datos se leen siempre juntos y son pocos: una sola lectura lo trae todo. Si cada elemento tiene varios campos, se guarda una lista de subdocumentos.
- **Referenciar** conviene si se consultan por separado o si la lista crece sin límite. Cedes esa lectura única: hace falta otra consulta o un `$lookup`.

{{paso 4}}

El límite es duro: **un documento no puede pasar de 16 MB**.

## Tres preguntas para decidir

1. ¿Se leen siempre juntos?
2. ¿Son pocos, y lo seguirán siendo?
3. ¿Nadie los busca por separado?

Tres «sí»: dentro. Un solo «no» ya es motivo para pensar en otra colección.

## Qué cede cada base

| | Ganas | Cedes |
|---|---|---|
| Tabla | La base rechaza lo inválido | Cambiar la forma exige migrar |
| Documento | Cada producto tiene los campos que necesita | Vigilar la forma pasa a ser cosa tuya |

> **Más adelante, en Spring:** la tabla será una `@Entity` y la colección un `@Document`. Esta decisión seguirá siendo tuya.
