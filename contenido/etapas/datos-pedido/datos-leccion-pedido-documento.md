En PostgreSQL repartiste el pedido porque una celda guarda un solo valor. En MongoDB un campo puede ser una lista de subdocumentos, así que el pedido **cabe entero**. Este es el de Luis:

```js
db.clientes.insertOne({ _id: 2, nombre: "Luis" })

db.pedidos.insertOne({
  _id: 7,
  clienteId: 2,
  lineas: [
    { producto: "Libro", cantidad: 1, precio: 18 },
    { producto: "Disco", cantidad: 3, precio: 15 }
  ]
})
```

`insertOne` guarda un documento. `_id` es su clave primaria: si lo pones tú, no puede repetirse.

Leer el pedido es una sola lectura, sin `join`. Y guardarlo es **todo o nada sin pedirlo**: un documento se escribe entero o no se escribe.

{{paso 5}}

## Las tres preguntas, con el pedido

| | Líneas | Cliente |
|---|---|---|
| ¿Se leen siempre juntos? | sí | no |
| ¿Son pocos? | sí | sí |
| ¿Nadie los busca por separado? | sí | no: tiene su propia página |
| **Decisión** | **dentro** | **`clienteId`** |

## ¿Copiar o apuntar?

El nombre y el precio del libro se **copian** en la línea. El cliente solo se **apunta**. La diferencia está en qué quieres ver si cambia:

- El libro sube a 22. El pedido viejo debe seguir diciendo 18: **copia**.
- Luis corrige su nombre. Quieres ver el nuevo en todas partes: **apunta**.

Es la misma decisión que en la tabla `lineas`: una copia es buena cuando es **la foto de un momento**.

## Lo que cedes

MongoDB no tiene claves foráneas. Puedes escribir `clienteId: 99` y entra sin protestar: vigilarlo es cosa tuya.

Y preguntar por el otro lado cuesta más. «¿Cuántos libros se han vendido?» obliga a mirar dentro de la lista de cada pedido.
