**¿Qué `join` no pierde a nadie?** `join` pierde a los que están en una sola tabla. `left join`, a los que solo están en la segunda.
---
**Una fila sin pareja llega con `null`** en todas las columnas del otro lado. Con eso se sabe si falta o si sobra: mira el `id`, que nunca es `null` en su propia tabla.

Y el `id` que enseñas tiene que salir de la tabla donde sí esté.
---
**Si se te escapa un producto retirado en una tabla y a la venta en la otra**, es por `<>`. Con un `null` a un lado no da verdadero: da `null`, y el `where` lo descarta.
---
**Casi el código.**

- `coalesce(o.id, c.id) as id`
- `case when c.id is null then 'falta' when … then 'sobra' else 'distinto' end as problema`
- `from original o full join copia c on c.id = o.id`
- un `where` con cuatro condiciones unidas por `or`; la última, `o.retirado is distinct from c.retirado`
