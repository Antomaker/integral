Una cola lleva dos clases de trabajo: avisos, que tardan 10 ms, e informes, que tardan 2 segundos. Solo uno de cada cien es un informe. Hay dos trabajadores, y no están agobiados.

De vez en cuando los dos están con un informe. Todo lo demás espera detrás, aunque solo tarde 10 ms.

Simulamos dos millones de mensajes y medimos cuánto **espera un aviso**:

| Reparto | De media | p99 |
|---|---|---|
| Una cola, dos trabajadores | 60 ms | **1,4 s** |
| Dos colas, un trabajador cada una | 1 ms | 14 ms |

Los mismos trabajadores, cien veces menos espera. Separar no da capacidad: evita que **lo lento tape a lo rápido**.

## Cómo se separa

- **Por duración:** informes en una, avisos en otra.
- **Por urgencia:** los códigos para entrar no van con el boletín.
- **Por cliente:** si uno manda un millón de golpe, que no pare a los demás.

Con prioridades dentro de una cola pasa algo parecido, con un peligro: si siempre llega algo urgente, lo demás **no sale nunca**. Con dos colas, cada una tiene su trabajador y las dos avanzan.

## El reparto entre trabajadores

RabbitMQ entrega mensajes por adelantado para no perder tiempo. Cuántos, lo dice el **prefetch**. Pusimos 100 mensajes, un trabajador lento (50 ms) y uno rápido (5 ms), y el lento llegó primero:

| Prefetch | Hizo el lento | Hizo el rápido | Total |
|---|---|---|---|
| 250 | 100 | 0 | 5,1 s |
| 1 | 13 | 87 | 0,7 s |

Con 250, el primero se llevó todos y el otro miraba. Con 1, cada uno pide cuando acaba.

En Spring Boot es `spring.rabbitmq.listener.simple.prefetch`, y de fábrica vale 250. Para trabajos largos, bájalo mucho. Para trabajos de menos de un milisegundo, 1 es lento: se va el tiempo en pedir.

**Qué cedes:** con dos colas, el trabajador de informes está parado cuando no hay informes. Es el precio de que nadie los espere.

**En la entrevista:** «Los avisos tardan y la CPU está al 30 %. ¿Qué miras?» «Si comparten cola con algo lento, y cuántos mensajes acapara cada consumidor».
