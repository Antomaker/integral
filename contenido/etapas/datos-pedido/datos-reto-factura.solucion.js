db.clientes.insertOne({ _id: 1, nombre: "Ana" })

db.pedidos.insertOne({
  _id: 1,
  clienteId: 1,
  lineas: [
    { producto: "Taza", cantidad: 2, precio: 20 },
    { producto: "Plato", cantidad: 1, precio: 12 }
  ]
})
