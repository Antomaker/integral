Las réplicas repiten **todas** las escrituras. Si una máquina no puede con ellas, o los datos no caben, hay que **partir**: cada trozo, en un sitio distinto. Se llama partición, o *sharding* cuando van a máquinas distintas.

Todo depende de una decisión: **la clave de partición**. Con ella se sabe en qué trozo va cada fila.

| | Por rango | Por *hash* |
|---|---|---|
| Reparto | enero aquí, febrero allí | según el *hash* de la clave |
| Pedir un intervalo | va a un trozo | va a todos |
| Claves que crecen (fecha, id) | **todo al último trozo** | repartidas |

## La trampa del id que crece

Repartimos 20.000 pedidos en un MongoDB 8 con dos máquinas, con ids del 1 al 20.000:

| Clave | Máquina 1 | Máquina 2 |
|---|---|---|
| `{ _id: 1 }` (rango) | 20.000 | **0** |
| `{ _id: 'hashed' }` | 9.859 | 10.141 |

Con rango, lo nuevo siempre es lo mayor y cae en el mismo sitio. Pagas dos máquinas y trabaja una. MongoDB mueve trozos después, pero **las escrituras nuevas** siguen yendo a la misma.

El *hash* lo arregla, y a cambio pedir «del 10 al 20» pregunta a las dos.

## Lo mejor de los dos

Una clave compuesta: el cliente decide el trozo y la fecha ordena dentro. «Los pedidos de Ana de marzo» va a un solo sitio, y ya salen en orden.

## Cómo se elige

1. Escribe tus **tres consultas más frecuentes**. La clave tiene que estar en ellas.
2. ¿Tiene muchos valores distintos? El país no sirve: no pasan de doscientos, y uno se lleva la mitad.
3. ¿Hay un valor que se lleve demasiado? Una clave con el 30 % del tráfico deja al menos el 30 % en un trozo, **partas como partas**.

**Qué cedes:** las uniones y las transacciones entre trozos son lentas o no existen. Antes de partir: un índice, una máquina mayor, archivar lo viejo, réplicas para leer. Una sola base PostgreSQL llega muy lejos.

**En la entrevista:** «¿Por qué clave partirías los pedidos?» «Por cliente, porque casi todo se pregunta por cliente. Miraría si alguno es enorme».

*El orden sigue el módulo [Databases and Replication](https://learnsystem.design/learn/databases-and-replication/) de sysdojo (en inglés), con un laboratorio para cada tema. El texto, el código y las cifras son de aquí.*
