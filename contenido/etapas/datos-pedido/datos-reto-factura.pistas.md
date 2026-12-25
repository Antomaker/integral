**Copiar o apuntar.** Si Ana cambia de nombre, ¿qué tiene que enseñar el pedido? ¿Y si la taza sube de precio?

Uno de los dos se apunta y el otro se copia.
---
**`cliente: "Ana"` sobra.** En su lugar va `clienteId`, con el número que Ana lleva en `_id`.

**`lineas` ya es una lista**, pero de textos. Cada texto pasa a ser un subdocumento, `{ }`, con sus tres datos.
---
**Casi el código.** Una línea tiene esta forma, y entre una y otra va una coma:

`{ producto: …, cantidad: …, precio: … }`

El nombre del producto va entre comillas; los números, no.
