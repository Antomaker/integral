Una réplica repite lo que hace la primaria. ¿Qué se le manda exactamente? Hay tres respuestas, y las tres existen.

| Se manda | Ejemplo | Problema |
|---|---|---|
| La **orden** | `update t set precio = precio + 1` | `random()` o `now()` pueden dar otro valor en cada máquina |
| Los **bytes** que cambiaron en disco | página 812, posición 40 | Las dos necesitan la misma versión mayor de la base |
| Las **filas** que cambiaron | id 7: precio 21 | Una orden que toca muchas filas pesa mucho |

PostgreSQL usa la segunda para sus réplicas (física) y ofrece la tercera (lógica) para copiar solo unas tablas, actualizar de versión sin parar o avisar a otros sistemas.

Una orden corta puede ser mucho diario. En PostgreSQL 16, un `update` de una línea sobre 100.000 filas escribió **28 MB**. Todo eso viaja a cada réplica. Por eso los cambios masivos se hacen por tandas.

## Cuánto tarda en ponerse al día

La primaria escribe 12.000 cambios por segundo durante una hora y la réplica aplica 10.000. Se queda atrás:

```text
pendiente = (12.000 - 10.000) × 3.600 = 7,2 millones de cambios
retraso   = 7,2 millones / 10.000 = 12 minutos
```

Acaba el pico. ¿Cuándo alcanza? Depende de lo que le **sobre**:

| Escrituras después del pico | Le sobran | Tarda en alcanzar |
|---|---|---|
| 4.000 | 6.000 | 20 minutos |
| 9.000 | 1.000 | 2 horas |

Una réplica que va justa todos los días no se recupera de un mal día.

## El informe que se cancela

En la réplica corre un informe largo. Mientras, la primaria borra filas y limpia. La réplica tiene que elegir: retrasar el diario o cortar el informe. PostgreSQL espera un rato, 30 segundos de fábrica, y corta:

```
ERROR:  canceling statement due to conflict with recovery
DETAIL:  User query might have needed to see row versions that must be removed.
```

Con `max_standby_streaming_delay` más alto, el informe termina y la réplica se retrasa. Lo habitual es tener una réplica para informes y otra para sustituir a la primaria.

**Qué cedes:** la misma réplica no puede ir al día y aguantar informes largos.

**En la entrevista:** «La réplica va 12 minutos por detrás. ¿Qué miras?» «Si aplica menos de lo que llega, si hay una consulta larga que la frena, o un cambio masivo. Y cuánto le sobra para alcanzar».

*El orden sigue el módulo [Databases and Replication](https://learnsystem.design/learn/databases-and-replication/) de sysdojo (en inglés), con un laboratorio para cada tema. El texto, el código y las cifras son de aquí.*
