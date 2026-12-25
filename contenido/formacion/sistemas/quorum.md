Con una primaria, si cae, no se escribe hasta el relevo. Otras bases, como Cassandra, no tienen: **cualquier copia acepta escrituras**. ¿Cómo sabes entonces que lees lo último?

Tres números:

- **N**: cuántas copias hay.
- **W**: cuántas tienen que confirmar una escritura.
- **R**: a cuántas se pregunta al leer.

Si **R + W > N**, el grupo que lees y el que confirmó comparten al menos una copia. Esa trae el dato nuevo, y se reconoce por su versión.

```text
N = 3, W = 2, R = 2      escribieron:  A  B
                         leo de:          B  C     ← B lo tiene
```

## Lo que cuesta

Lo simulamos leyendo **justo** al confirmarse la escritura, con un 2 % de respuestas lentas:

| N, W, R | R + W > N | Lecturas viejas | Escribir, p99 | Leer, p99 |
|---|---|---|---|---|
| 3, 1, 1 | no | 52 % | 9 ms | 9 ms |
| 3, 2, 1 | no | 26 % | 17 ms | 9 ms |
| 3, 2, 2 | sí | 0 % | 17 ms | 17 ms |
| 3, 3, 1 | sí | 0 % | **110 ms** | 9 ms |
| 3, 1, 3 | sí | 0 % | 9 ms | **110 ms** |

Mira las dos últimas: si esperas a **todas**, esperas a la más lenta. Con 2 de 3 puedes ignorar a una.

Y si una cae, con W = 3 no se escribe nada. Con W = 2 y R = 2 todo sigue. Por eso 3, 2, 2 es lo más corriente.

El 52 % es el peor momento posible. Un segundo después, casi todas serían buenas.

## Lo que no promete

R + W > N no arregla todo:

- **Dos escrituras a la vez** en la misma clave: es la lección siguiente.
- **Una escritura que falló a medias**: llegó a una copia y no a dos. No se confirmó, pero está ahí, y unas lecturas la verán y otras no.
- **Quórum relajado**: algunas bases, si faltan copias, guardan en otra máquina que no es de las N. Aceptan más escrituras, y los grupos pueden no coincidir.

No es lo mismo que una transacción. «Queda una taza» y «véndela» siguen siendo dos pasos.

**Qué cedes:** cada punto que subes en R o en W es tiempo de espera y menos tolerancia a caídas. Elige por operación: para un «me gusta», W = 1 basta.

**En la entrevista:** «Con N = 5 y W = 3, ¿qué R necesitas?» «Tres: 3 + 3 es más que 5. Y aguanto dos copias caídas».

*El orden sigue el módulo [Databases and Replication](https://learnsystem.design/learn/databases-and-replication/) de sysdojo (en inglés), con un laboratorio para cada tema. El texto, el código y las cifras son de aquí.*
