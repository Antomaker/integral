Una caché ya no basta y pones diez. Hace falta una regla para saber en cuál está cada producto. La primera que se ocurre:

```java
int nodo = Math.floorMod(clave.hashCode(), 10);
```

Reparte bien y no hay que guardar nada. Ahora añades la número once y cambias el 10 por un 11.

**El 91 % de las claves cambia de sitio.** Lo medimos con 100.000. Casi todo lo guardado está ahora en la caché equivocada, así que casi todo falla y va a la base. Añadiste un servidor para aliviarla y la has tumbado.

## Por qué tantas

El 25 entre 10 da resto 5; entre 11, da resto 3. Cambiar el divisor cambia casi todos los restos. Para conservar su sitio, una clave tendría que dar el mismo resto con los dos, y eso le pasa a una de cada once.

Lo justo sería mover solo las que le tocan al nuevo: una de cada once, el **9 %**.

## No solo pasa al crecer

Si un servidor se cae, el 10 pasa a 9 y ocurre lo mismo. Justo en el peor momento.

## Cuándo sí vale

- Si el número de partes **nunca cambia**.
- Con **partes fijas**: creas muchas más partes que servidores, por ejemplo 16.384, y apuntas en una tabla qué servidor tiene cada una. La clave no cambia de parte; se mueven partes enteras. Así funciona Redis Cluster.

La otra salida es que la regla no dependa de cuántos servidores hay. Es la lección siguiente.

`floorMod` y no `%`: un `hashCode` puede ser negativo, y con `%` saldría un nodo negativo.

**Qué cedes:** el resto es lo más simple que hay. Lo pagas entero el día que cambias el número de servidores.

**En la entrevista:** «¿Qué pasa si usas `hash % N` y añades un servidor?» «Se mueven casi todas las claves. Con una caché, es una avalancha contra la base».

*El orden de los temas sigue el módulo [Scaling a Service](https://learnsystem.design/learn/scaling-a-service/) de sysdojo (en inglés), que tiene un laboratorio para cada uno. El texto, el código y las cifras son de aquí.*
