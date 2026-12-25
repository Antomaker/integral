db.clientes.updateOne({ _id: 1 }, { $set: { nombre: "Ana Ruiz" } });
({
  pedidos: db.pedidos.find().toArray(),
  total: db.pedidos.aggregate([
    { $unwind: "$lineas" },
    { $group: { _id: null, total: { $sum: { $multiply: ["$lineas.cantidad", "$lineas.precio"] } } } }
  ]).toArray().map((r) => r.total),
  clienteHoy: db.pedidos.aggregate([
    { $lookup: { from: "clientes", localField: "clienteId", foreignField: "_id", as: "cliente" } }
  ]).toArray().flatMap((p) => p.cliente.map((c) => c.nombre))
})
