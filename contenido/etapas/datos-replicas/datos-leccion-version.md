Dentro de PostgreSQL, el diario llega una vez y en orden. Pero muchas copias se hacen **por fuera**: la tienda avisa al buscador, al almacén o a la web de otro país. Los avisos van por la red, y la red:

- **repite**: no llegó la confirmación y se mandó otra vez;
- **desordena**: dos avisos por dos caminos, y el segundo llega antes.

Si los aplicas según llegan, la copia acaba con el precio antiguo, y **nadie se entera**.

{{paso 5}}

## Mandar cómo queda, no qué pasó

- «Resta 1» aplicado dos veces resta 2.
- «Quedan 6» aplicado dos veces deja 6.

El segundo es **idempotente**, como la clave del pedido. Arregla las repeticiones.

## Numerar

Queda el orden. Cada cambio lleva una **versión** que sube de uno en uno, y la copia recuerda la última que aplicó:

> Si lo que llega no es más nuevo que lo que tengo, no hago nada.

La hora no sirve como versión: los relojes de dos máquinas nunca marcan lo mismo, y dos cambios pueden caer en el mismo instante. Un número que lleva la fila, sí.

## En SQL

`on conflict` no solo sabe ignorar. También sabe **cambiar** lo que había:

```sql
insert into copia (id, precio, version)
values (1, 22, 5)
on conflict (id) do update
set precio  = excluded.precio,
    version = excluded.version
where excluded.version > copia.version;
```

- **`excluded`** es la fila que llega, la que no se ha podido insertar.
- **`copia`** es la que ya estaba.
- El **`where`** decide si se cambia. Si no se cumple, no pasa nada y no da error.

Todo en una sola orden: entre mirar la versión y escribir no cabe nadie.

## Lo que cedes

Una columna más en cada tabla que se copia, y alguien que la suba en cada cambio. Y un borrado no se puede mandar como «ya no está»: si después llega un cambio atrasado, el producto **resucita**. Se manda como un cambio más, «retirado», con su versión.
