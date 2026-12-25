({
  catalogo: db.productos.find({}, { _id: 0 }).sort({ nombre: 1 }).toArray(),
  conTallaM: db.productos.find({ tallas: "M" }).toArray().map((p) => p.nombre)
})
