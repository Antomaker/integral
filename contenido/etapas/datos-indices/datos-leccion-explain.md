No adivines si un índice se usa: **pregúntalo**. Pon `explain` delante de la consulta y la base te cuenta su plan sin ejecutarla:

```sql
explain select * from pedidos where cliente_id = 42;
```

Sin índice:

```
Seq Scan on pedidos
  Filter: (cliente_id = 42)
```

Con índice:

```
Index Scan using pedidos_cliente on pedidos
  Index Cond: (cliente_id = 42)
```

| Lo que lees | Qué significa |
|---|---|
| `Seq Scan` | recorre la tabla entera |
| `Filter` | lee la fila y **después** decide si vale |
| `Index Scan` | va por el índice a cada fila |
| `Bitmap Index Scan` | va por el índice, apunta las direcciones y las lee juntas |
| `Index Cond` | el índice ya le da solo las que valen |
| `Sort` | ha tenido que ordenar |

`explain analyze` además la ejecuta y da tiempos reales. Ojo: la ejecuta **de verdad**. Con un `delete`, borra.

## A veces no lo usa, y hace bien

La base calcula cuánto cuesta cada camino y elige el más barato. Si la tabla tiene 50 filas, recorrerla es más rápido que abrir el índice. Si pides «todos los entregados» y lo son el 95 %, también: iría del índice a la tabla casi para cada fila.

Por eso probar índices con diez filas no demuestra nada. Para decidir usa estadísticas de los datos, que se actualizan solas; después de una carga grande puedes pedirlo con `analyze pedidos;`.

## Lo que cedes

El plan que ves es el de **hoy**, con los datos de hoy. La misma consulta puede cambiar de camino cuando la tabla crezca. Se vuelve a mirar; no se supone.
