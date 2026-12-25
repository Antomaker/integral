En una cola, el mensaje hecho se borra. Un **registro** (*log*) funciona de otra manera: los mensajes se apuntan uno detrás de otro y **se quedan** unos días. Cada lector recuerda por qué página va. Kafka es el más conocido.

| | Cola | Registro |
|---|---|---|
| Al leer | desaparece | sigue ahí |
| Otro equipo quiere lo mismo | otra cola | otro marcador |
| Volver a leer lo de ayer | no se puede | se mueve el marcador |
| Apartar uno y seguir | fácil | lo programas tú |

Ese marcador se llama ***offset***. En Kafka 60 mensajes los leyó un grupo, después otro, y después el mismo otra vez desde el principio: 60 en cada lectura. Así se corrige un cálculo que estaba mal, o se añade un servicio nuevo que necesita lo de la semana pasada.

## Orden y reparto a la vez

Una sola fila mantiene el orden y tiene un solo lector. Con muchos lectores se pierde el orden: «pedido cancelado» puede llegar antes que «pedido creado».

La salida es partir el registro en **particiones** y elegir la partición con una clave:

```java
new ProducerRecord<>("pedidos", "cliente-3", "pedido creado");
```

Misma clave, misma partición. **Dentro** de una partición el orden se mantiene. Entre particiones no hay ninguno.

Mandamos diez cambios de seis clientes a tres particiones. Los de cada cliente llegaron en orden. Pero mira el reparto:

| Partición | Clientes |
|---|---|
| 0 | 2 |
| 1 | 4 |
| 2 | **ninguno** |

Con pocas claves, el *hash* no reparte bien. Con miles, sí. Y si un cliente hace la mitad de los pedidos, su partición va llena aunque añadas otras: la clave caliente de siempre.

## Qué clave poner

La de **aquello cuyo orden importa**. Si es el pedido, `pedidoId`: reparte mejor que el cliente. Si no importa ninguno, sin clave.

**Qué cedes:** los mensajes se borran al acabar el plazo, los hayas leído o no. Un lector parado más tiempo que ese plazo pierde datos.

*Se probó con Kafka de verdad, de un solo nodo, sin medir su velocidad.*

**En la entrevista:** «¿Kafka mantiene el orden?» «Dentro de una partición. Por eso elijo como clave aquello que tiene que ir ordenado».

*El orden sigue el módulo [Queues and Streams](https://learnsystem.design/learn/queues-and-streams/) de sysdojo (en inglés), con un laboratorio para cada tema. El texto, el código y las cifras son de aquí.*
