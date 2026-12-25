La regla es corta: **una tabla para cada cosa, y cada dato en un solo sitio**. Se llama *normalizar*.

¿Qué cosas hay? Clientes, productos y pedidos. Cada una tiene su tabla y su `id`.

## El pedido apunta a su cliente

Un cliente hace **muchos** pedidos y cada pedido es de **uno**. El `id` del uno se guarda en el lado de los muchos.

`clientes`:

| id | nombre | ciudad |
|---|---|---|
| 1 | Ana | Cali |
| 2 | Luis | Pasto |

`pedidos`:

| id | cliente_id |
|---|---|
| 1 | 1 |
| 2 | 1 |

El nombre de Ana ya no se repite: solo su número. Si se muda, cambia una fila.

## La línea une pedido y producto

Un pedido lleva muchos productos, y un producto sale en muchos pedidos. Con «muchos» a los dos lados no sirve una columna: hace falta **otra tabla en medio**.

`productos`:

| id | nombre | precio |
|---|---|---|
| 1 | Taza | 20.00 |
| 2 | Plato | 12.00 |

`lineas`:

| pedido_id | producto_id | cantidad | precio |
|---|---|---|---|
| 1 | 1 | 2 | 20.00 |
| 1 | 2 | 1 | 12.00 |
| 2 | 1 | 1 | 20.00 |

Es el mapa de tu clase `Pedido`, puesto en filas: el producto es la clave y la cantidad, el valor.

¿Y su clave primaria? En un mapa, una clave no se repite. Aquí, un producto no se repite **dentro del mismo pedido**. La identidad son las dos columnas juntas, y se escribe en una línea aparte, al final de la tabla:

```sql
create table lineas (
    pedido_id   int,
    producto_id int,
    cantidad    int,
    precio      numeric(10, 2),
    primary key (pedido_id, producto_id)
);
```

## Una repetición a propósito

El precio está en `productos` y también en `lineas`. ¿No iba cada dato en un solo sitio?

Son **dos datos distintos**: lo que la taza cuesta hoy y lo que Ana pagó aquel día. Si mañana sube a 25, el pedido de Ana tiene que seguir diciendo 20.

## Lo que cedes

Para ver un pedido completo hay que visitar cuatro tablas. A cambio, cada dato se corrige en un solo sitio.
