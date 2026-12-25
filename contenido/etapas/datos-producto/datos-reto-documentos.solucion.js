db.productos.insertMany([
  { nombre: "Camiseta", precio: 25, tallas: ["S", "M", "L"] },
  { nombre: "Libro", precio: 18, detalle: { autor: "Ana Ruiz", paginas: 320 } }
])
