(() => {
  const etapas = (plan) => (plan ? [plan.stage, ...etapas(plan.inputStage)] : []);
  const camino = (consulta) => {
    const { queryPlanner, executionStats: leido } = consulta.explain("executionStats");
    const pasos = etapas(queryPlanner.winningPlan);
    if (pasos.includes("COLLSCAN")) return "recorre toda la colección";
    if (pasos.includes("SORT")) return "usa un índice, pero tiene que ordenar";
    return leido.totalDocsExamined > leido.nReturned ? "lee documentos de más" : "va directa";
  };
  const resultado = {
    baratosDeUnaCategoria: camino(db.productos.find({ categoria: "hogar" }).sort({ precio: 1 }).limit(10)),
    porCodigo: camino(db.productos.find({ codigo: "P7" })),
    porTalla: camino(db.productos.find({ tallas: "XL" })),
    productos: db.productos.countDocuments(),
    tresIndicesComoMaximo: db.productos.getIndexes().length <= 4
  };
  try {
    db.productos.insertOne({ codigo: "P7" });
    resultado.codigoRepetido = "entra";
  } catch {
    resultado.codigoRepetido = "rechazado";
  }
  return resultado;
})()
