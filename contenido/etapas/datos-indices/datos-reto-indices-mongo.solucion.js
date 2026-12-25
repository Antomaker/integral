// 3.000 productos. No cambies los datos.
db.productos.insertMany(
  Array.from({ length: 3000 }, (_, i) => ({
    codigo: "P" + i,
    categoria: ["hogar", "ropa", "libros"][i % 3],
    precio: (i * 7919) % 500,
    tallas: i % 100 === 1 ? ["L", "XL"] : ["S", "M"]
  }))
)

db.productos.createIndex({ categoria: 1, precio: 1 })
db.productos.createIndex({ codigo: 1 }, { unique: true })
db.productos.createIndex({ tallas: 1 })
