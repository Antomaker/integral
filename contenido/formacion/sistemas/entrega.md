Un consumidor recibe un mensaje, hace el trabajo y le dice a la cola «hecho» (*ack*). Entonces la cola lo borra. ¿Y si se cae en medio? Depende de **cuándo** lo dice.

- **Antes de trabajar:** la cola lo borra, el programa se cae y nadie lo hace. Se **pierde**.
- **Después:** el trabajo está hecho, se cae antes de avisar y la cola lo entrega otra vez. Se **repite**.

Lo probamos en RabbitMQ con 1.000 mensajes y un consumidor que se cae en uno de cada veinte:

| El *ack* | Hechos | Perdidos | Repetidos |
|---|---|---|---|
| Antes | 954 | **46** | 0 |
| Después | 1.000 | 0 | **48** |

No hay un tercer orden. Entre hacer algo y avisar siempre cabe una caída. Por eso se elige **después**, «al menos una vez», y se prepara el programa para las repeticiones.

## Que repetir no haga daño

Cada mensaje lleva un número propio. Se apunta **en la misma transacción** que el trabajo:

```sql
with nuevo as (
  insert into hechos values ('a81bc81b-dead-4e5d-abff-90865d1e13b1')
  on conflict do nothing
  returning mensaje
)
update existencias set quedan = quedan - 1
where id = 1 and exists (select 1 from nuevo);
```

La primera vez dice `UPDATE 1`. La segunda, `UPDATE 0`: quedaban 10 y siguen siendo 9.

Si lo apuntas en otro sitio, vuelve el problema: se cae entre lo uno y lo otro.

## Repetido sin que nadie se caiga

Un trabajo tarda más de lo que la cola está dispuesta a esperar. Lo da por perdido y se lo entrega a otro, con el primero todavía trabajando. **Lento no es muerto**, pero desde fuera se ven igual. Ese plazo tiene que ser bastante mayor que tu trabajo más largo.

## «Exactamente una vez»

Se anuncia mucho. Lo que se puede lograr es que el **efecto** ocurra una vez: entrega al menos una vez, más un programa que reconoce lo repetido. Y si el efecto está fuera, como cobrar con otra empresa, se le manda a ella ese mismo número.

**Qué cedes:** la tabla de hechos crece, y hay que borrar lo viejo cuando ya no pueda repetirse.

**En la entrevista:** «¿Garantiza la cola que se cobra una sola vez?» «No. Garantiza que llega al menos una. Que se cobre una vez lo hago yo, con un número por pedido».

*El orden sigue el módulo [Queues and Streams](https://learnsystem.design/learn/queues-and-streams/) de sysdojo (en inglés), con un laboratorio para cada tema. El texto, el código y las cifras son de aquí.*
