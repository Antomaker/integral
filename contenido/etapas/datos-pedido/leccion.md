Tu clase `Pedido` guarda varias líneas en un mapa. Una tabla no tiene mapas: cada celda guarda **un solo valor**. ¿Dónde pones «2 tazas y 1 plato»?

La primera idea suele ser una tabla con todo:

| pedido | cliente | ciudad | producto | cantidad |
|---|---|---|---|---|
| 1 | Ana | Cali | Taza | 2 |
| 1 | Ana | Cali | Plato | 1 |
| 2 | Ana | Cali | Taza | 1 |

Funciona, hasta que algo cambia:

- **Ana se muda.** Hay que corregir tres filas. Si se te escapa una, Ana vive en dos ciudades y nadie sabe cuál es la buena.
- **Llega Luis, que aún no ha comprado.** No hay dónde apuntarlo sin inventarse un pedido.
- **Se borran los pedidos de Ana.** Con ellos desaparece también Ana.

Las tres tienen la misma causa: la tabla cuenta **cosas distintas** a la vez.

## A dónde vas

1. **Repartir**: una tabla para cada cosa.
2. **Claves foráneas**: que nadie apunte a algo que no existe.
3. **JOIN**: volver a juntar lo repartido al leerlo.
4. **Sumar**: el total de cada pedido.
5. **Transacciones**: guardar el pedido entero o nada.
6. **El mismo pedido en MongoDB**, donde sí cabe en un solo sitio.

Hay tres retos por el camino: crear las tablas, calcular los totales y guardar el pedido como documento.
