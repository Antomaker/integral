Un servidor tarda 10 ms en atender una petición. Le llegan 80 por segundo, así que trabaja el 80 % del tiempo y le sobra el 20 %. ¿Tarda 10 ms en contestar? No: de media, **50**.

Las peticiones no llegan ordenadas. A veces llegan cinco juntas y cuatro esperan. Ese hueco del 20 % estaba, pero en otro momento.

## El codo

Lo simulamos con un millón de peticiones en un servidor:

| Ocupado | Tiempo medio | Frente a los 10 ms |
|---|---|---|
| 50 % | 20 ms | el doble |
| 80 % | 50 ms | cinco veces |
| 90 % | 97 ms | diez veces |
| 95 % | 196 ms | veinte veces |

Pasar del 50 % al 80 % añade 30 ms. Pasar del 90 % al 95 %, casi 100. La curva se dobla hacia arriba: es el **codo**.

Con llegadas y duraciones al azar, la cuenta es sencilla: `tiempo = duración / (1 - ocupación)`. Con 0,8 sale 10 / 0,2 = 50.

## Qué se hace con esto

- **No planees al 95 %.** El margen no es desperdicio: es lo que mantiene bajo el tiempo de respuesta.
- **Acortar la petición ayuda dos veces**: tarda menos y además baja la ocupación.
- **Por encima del 100 % no hay arreglo.** Entra más de lo que sale y la cola crece sin fin. Ahí toca añadir servidores o rechazar peticiones.

**Qué cedes:** servidores a medio usar cuestan dinero. Se elige cuánto margen compras según lo que te cueste ir lento.

**En la entrevista:** «La CPU está al 85 % y la web va lenta. ¿No sobra un 15 %?» «Sobra de media. Las peticiones llegan a ráfagas y, cerca del límite, la cola crece mucho más deprisa que la carga».

*El orden de los temas sigue el módulo [Scaling a Service](https://learnsystem.design/learn/scaling-a-service/) de sysdojo (en inglés), que tiene un laboratorio para cada uno. El texto, el código y las cifras son de aquí.*
