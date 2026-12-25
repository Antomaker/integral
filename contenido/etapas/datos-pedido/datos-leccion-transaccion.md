Confirmar un pedido son varias órdenes: restar existencias, crear el pedido y guardar sus líneas. Si el servidor se apaga a la mitad, vuelven las tazas perdidas.

En Java comprobaste todo antes de tocar nada. Contra un apagón eso no basta. La base tiene algo mejor:

```sql
begin;
update productos set existencias = existencias - 2 where id = 1;
insert into pedidos (cliente_id) values (1);
commit;
```

Lo que va entre `begin` y `commit` es una **transacción**: se guarda entero o no se guarda. Hasta el `commit`, los demás no ven nada de lo que has hecho.

Si algo va mal, `rollback` lo deja todo como estaba antes del `begin`. Un apagón tiene el mismo efecto: lo que no llegó al `commit` no cuenta.

{{paso 4}}

Si una orden falla dentro de la transacción, PostgreSQL rechaza las siguientes. Y aunque escribas `commit`, hace un `rollback`.

## Dos clientes a la vez

Queda 1 taza. Ana y Luis la piden en el mismo instante. Esto falla aunque cada uno use su transacción:

1. Ana lee: queda 1. Luis lee: queda 1.
2. Los dos piensan que hay bastante.
3. Los dos restan. Se ha vendido dos veces la misma taza.

El hueco está entre leer y escribir. Se cierra haciendo las dos cosas **en una sola orden**:

```sql
update productos
set existencias = existencias - 1
where id = 1 and existencias >= 1;
```

Quien llega segundo espera a que el primero termine y vuelve a mirar la condición. Ya no se cumple, y la base responde que ha cambiado **0 filas**. Esa es la señal de que no quedan.

Como última red, `check (existencias >= 0)` en la tabla: aunque alguien olvide el `where`, nunca habrá tazas negativas.

## Lo que cedes

Mientras una transacción no termina, quien quiera cambiar las mismas filas espera. Por eso se hacen **cortas**: no llames a otro servicio, como el del pago, con una abierta.

> **Después, en Spring:** `@Transactional` pondrá el `begin` y el `commit` por ti.
