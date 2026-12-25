Una **réplica** es otra base de datos, en otro servidor, que recibe cada cambio de la principal y lo aplica. A la que recibe las escrituras se le llama **primaria**.

Si la primaria se rompe, la réplica ya tiene los datos y toma su lugar. Adiós a restaurar durante horas.

Mientras tanto, la réplica es de **solo lectura**. Si intentas escribir en ella:

```
ERROR:  cannot execute INSERT in a read-only transaction
```

## La pregunta que lo decide todo

Ana confirma un pedido. ¿Cuándo le dice la primaria «guardado»?

- **Copia asíncrona**: en cuanto lo tiene ella. Se lo manda a la réplica enseguida, pero no espera. Es lo que hace PostgreSQL si no dices nada.
- **Copia síncrona**: cuando la réplica confirma que también lo tiene.

La diferencia son unos milisegundos, y solo se nota el día que cae.

{{paso 2}}

El pedido 1002 no falló. Ana vio «gracias por tu compra». Simplemente ya no existe.

{{paso 3}}

## Una réplica no es una copia de seguridad

La réplica copia **todo**, también los errores. Si ejecutas `delete from pedidos`, un instante después la réplica también está vacía. La réplica protege de un disco roto; la copia, de un error. Se necesitan las dos.

## Lo que cedes

- **Asíncrona**: rápida, pero aceptas perder los últimos pedidos confirmados.
- **Síncrona**: no pierdes ninguno confirmado, pero cada escritura hace un viaje más. Y si la réplica deja de responder, **la primaria se queda esperando**: ninguna escritura termina. Has ganado seguridad y has añadido una segunda máquina capaz de pararte.

Por eso, quien va en serio con la copia síncrona pone **dos** réplicas y espera a cualquiera de ellas.
