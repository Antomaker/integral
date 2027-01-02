Dos personas compran a la vez. Cada una, por separado, lo hace todo bien. Juntas, pierden un dato.

## La actualización perdida

El saldo es 100. Dos programas leen, restan en su código y escriben el resultado:

| Programa A (quita 10) | Programa B (quita 20) |
|---|---|
| lee 100 | |
| | lee 100 |
| escribe 90 | |
| | escribe 80 |

Queda 80 y debía quedar 70. Lo ejecutamos con dos conexiones y es lo que pasa: **ningún error**.

Lo más simple es no traer el número al programa. Que reste la base:

```sql
update pedidos set total = total - 10 where id = 1 and total >= 10;
```

El segundo `update` espera al primero y resta sobre el valor **nuevo**. Si cambia 0 filas, es que no había suficiente.

## Cuánto ves de los demás

| Nivel | Qué ves | Al chocar |
|---|---|---|
| read committed | cada orden ve lo último confirmado | espera y sigue |
| repeatable read | una foto fija, del principio | da error |
| serializable | como si fueran una detrás de otra | da error |

El primero es el de siempre en PostgreSQL. Con él, leer dos veces la misma fila puede dar dos valores distintos en la misma transacción. Leer datos sin confirmar no pasa en ninguno.

## El caso que se escapa

Hay dos médicos de guardia y tiene que quedar uno. Los dos piden irse a la vez. Cada transacción cuenta dos, le parece bien y cambia **su** fila. No tocan la misma, así que ni `repeatable read` lo ve: no queda nadie. Se llama *write skew*.

Con `serializable`, una de las dos falla:

```sql
begin isolation level serializable;
select count(*) from pedidos where estado = 'pendiente';
update pedidos set estado = 'pagado' where id = 3;
commit;
```

## Reintentar es parte del trato

Con los dos niveles altos, el error `40001`, `could not serialize access`, no es una avería. Significa «repítela desde el principio», y tu programa tiene que hacerlo.

**Qué cedes:** más aislamiento, más reintentos. Empieza por `read committed` con la cuenta dentro del `update`, y sube solo donde la regla mire varias filas.
