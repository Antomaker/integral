Tu tienda prepara 100 pedidos por segundo. Casi siempre llegan 50, pero cada minuto hay cinco segundos en los que llegan 300. De media sobra sitio. En esos cinco segundos, no.

Una **cola** guarda lo que no cabe y lo entrega después. Convierte un fallo en una espera.

## ¿Cuánto tiene que caber?

En la ráfaga sobran 200 pedidos por segundo durante 5 segundos: **1.000**. Lo simulamos con diez horas de tráfico:

| Tope de la cola | Se rechaza | Espera más larga |
|---|---|---|
| 10 | 23 % | 0,1 s |
| 200 | 19 % | 2 s |
| 2.000 | 0 % | 11 s |

Con 2.000 no se pierde nada, y alguien espera once segundos. Para un correo es perfecto. Para una pantalla de pago, no.

## Cuando no es una ráfaga

Ahora llegan 120 por segundo **siempre**:

| Tope | Se rechaza | Espera media |
|---|---|---|
| 10 | 17 % | 0,07 s |
| 200 | 17 % | 2 s |
| 2.000 | 17 % | **20 s** |

Se pierde lo mismo con cualquier tope. Lo que sobra, sobra. La cola grande solo consigue que los demás esperen veinte segundos. **Una cola absorbe ráfagas; no da capacidad.**

## La cuenta que lo une todo

```text
espera = mensajes en la cola / mensajes que salen por segundo
200 / 100 = 2 segundos
```

Es la **ley de Little**, y sirve al revés: si prometes 2 segundos y sacas 100 por segundo, el tope es 200.

## Qué hace una cola llena

- **Rechazar al que llega.** Se entera y decide. En RabbitMQ, `x-overflow: reject-publish`: mandamos 300 a una cola con tope 200 y confirmó 200 y rechazó 100.
- **Tirar el más viejo.** Es lo que hace RabbitMQ si no dices nada. Vale para la posición de un repartidor, no para un pedido.
- **Frenar a quien envía.** Vale si quien envía puede esperar.

Quien publica solo se entera del rechazo si pide **confirmación**. Sin ella, el mensaje se pierde en silencio.

**Qué cedes:** cada hueco más en la cola es espera que aceptas a cambio de no rechazar.

**En la entrevista:** «La cola se llena cada día. ¿La haces mayor?» «Primero miro si es una ráfaga o si siempre entra más de lo que sale. En el segundo caso, una cola mayor solo añade espera».

*El orden sigue el módulo [Queues and Streams](https://learnsystem.design/learn/queues-and-streams/) de sysdojo (en inglés), con un laboratorio para cada tema. El texto, el código y las cifras son de aquí.*
