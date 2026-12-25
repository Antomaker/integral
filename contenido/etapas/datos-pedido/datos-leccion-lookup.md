El pedido solo guarda `clienteId: 2`. Para enseñar el nombre hay dos caminos.

**Dos lecturas.** Primero el pedido y después el cliente. A menudo es suficiente:

```js
const pedido = db.pedidos.findOne({ _id: 7 })
db.clientes.findOne({ _id: pedido.clienteId })
```

**Una lectura con `$lookup`**, que es el `left join` de MongoDB. Va dentro de `aggregate`, que recibe una lista de **etapas**: cada una trabaja sobre lo que dejó la anterior.

```js
db.pedidos.aggregate([
  { $match: { _id: 7 } },
  { $lookup: {
      from: "clientes",
      localField: "clienteId",
      foreignField: "_id",
      as: "cliente"
  } }
])
```

| Campo | Qué es | En SQL |
|---|---|---|
| `from` | la otra colección | `left join clientes` |
| `localField` | el campo de este documento | `pedidos.cliente_id` |
| `foreignField` | el campo del otro | `clientes.id` |
| `as` | dónde deja lo encontrado | no tiene equivalente |

El resultado es el pedido con un campo más:

```text
{ _id: 7, clienteId: 2, lineas: [ … ], cliente: [ { _id: 2, nombre: "Luis" } ] }
```

Mira los corchetes: `as` es **siempre una lista**, aunque solo haya uno. Si no encuentra a nadie, la lista sale vacía y el pedido aparece igual. Por eso se parece a `left join`, y no a `join`.

`$match` filtra, como `where`. Va **primero** para no buscar el cliente de pedidos que luego vas a tirar.

## ¿Tabla o documento para los pedidos?

| | Ganas | Cedes |
|---|---|---|
| Tablas | Nada huérfano; cualquier pregunta con `join` | Cuatro tablas para ver un pedido |
| Documento | El pedido entero en una lectura | Vigilar las referencias es cosa tuya |

Si casi todo lo que haces es **abrir un pedido**, el documento va a favor. Si haces muchos informes que cruzan clientes, productos y fechas, van a favor las tablas.

Una señal de alarma: si en cada pantalla necesitas un `$lookup`, estás usando MongoDB como si fueran tablas.
