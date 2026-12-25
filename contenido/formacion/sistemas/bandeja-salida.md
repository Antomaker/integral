Se paga un pedido. Hay que guardarlo en la base **y** avisar al almacén por la cola.

```java
pedidos.save(pedido);
rabbit.convertAndSend("pedidos.pagados", pedido.id());
```

Dos sistemas, y cabe una caída en medio: pedido guardado y almacén sin avisar. Al revés es peor: si avisas primero y la base falla, se prepara un pedido que no existe. `@Transactional` no lo arregla: la transacción es de la base, y la cola no participa.

## Escribir en un solo sitio

El aviso se guarda en una tabla **de la misma base**, en la misma transacción. Se llama *outbox*, bandeja de salida:

```sql
begin;
insert into pedidos values (42, 30);
insert into salida (tipo, datos) values ('pedido.pagado', '{"pedido": 42}');
commit;
```

O las dos filas o ninguna. Con un `rollback`, comprobamos que no quedaba ni pedido ni aviso.

Otro programa, el **repartidor**, lee lo pendiente, lo publica y lo marca:

```sql
select id, tipo, datos from salida
where enviado is null
order by id limit 100
for update skip locked;
```

`skip locked` deja tener dos repartidores: cada uno se salta lo que el otro tiene cogido. Con dos a la vez, uno se llevó los avisos 1, 3 y 4, y el otro 5, 6 y 7.

¿Dónde está el 2? No existe: su transacción se deshizo y el número se gastó. **Un hueco no es un aviso perdido.**

## Lo que queda

El repartidor publica y se cae antes de marcarlo. Al volver, lo publica otra vez. Así que quien recibe tiene que aguantar repetidos, como en «Perder o repetir». El `id` de la fila sirve de número del mensaje.

Con dos repartidores tampoco hay orden garantizado. Si importa, uno solo.

Hay otra forma: leer el **diario** de la base, el mismo que alimenta a las réplicas. Es lo que hace Debezium. Evita preguntar cada segundo y añade otra pieza que cuidar.

**Qué cedes:** el aviso sale un poco después, y la tabla hay que limpiarla.

*Probamos las tablas y los dos repartidores con PostgreSQL 16. Debezium, no.*

**En la entrevista:** «Guardas y publicas. ¿Qué puede salir mal?» «Que se haga una cosa y no la otra. Lo guardo todo en la base y publico desde ahí».
