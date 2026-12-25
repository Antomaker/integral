db.clientes.insertOne({ _id: 1, nombre: "Ana" })

db.pedidos.insertOne({
  _id: 1,
  cliente: "Ana",
  lineas: ["Taza", "Plato"]
})
