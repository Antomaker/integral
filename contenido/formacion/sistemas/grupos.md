Los lectores de Kafka se juntan en **grupos**. Dentro de un grupo, cada partición la lee **uno solo**. Pusimos cuatro lectores en un grupo y tres particiones:

| Lector | Lee |
|---|---|
| 1 | partición 0 |
| 2 | partición 1 |
| 3 | partición 2 |
| 4 | **nada** |

Más lectores que particiones no va más deprisa. **El número de particiones es el tope de lectores en paralelo.**

Dos grupos distintos, almacén y correo, no se reparten nada: cada uno lo lee todo.

## Cuándo se guarda el marcador

Es el *ack* de antes, con una diferencia: no se avisa por mensaje, sino «voy por aquí». Se leen de diez en diez y el programa se cae en el quinto:

| Se guarda | Trabajos hechos | Distintos |
|---|---|---|
| Al recibir los diez | 55 | 55: **se pierden 5** |
| Al terminar los diez | 65 | 60: **se repiten 5** |

Otra vez: después, y un programa que aguante repetidos. Guardarlo más a menudo repite menos y cuesta más viajes.

## Cuando entra o sale un lector

Las particiones se reparten de nuevo, y mientras tanto algunas no las lee nadie. Pasa en cada despliegue. También cuando un lector tarda demasiado con un lote: el grupo lo da por muerto. Lotes más pequeños, o más plazo.

## Cuántas particiones

Entran 6.000 mensajes por segundo y cada lector hace 500:

```text
6.000 / 500 = 12 lectores → 12 particiones como poco
```

Pon margen para crecer y para ponerte al día: 24. ¿Por qué no mil? Cada una son archivos abiertos, y al caer una máquina hay que elegir quién la sustituye en todas.

Quedarse corto sale caro, porque **añadir particiones cambia de sitio las claves**. Pasamos de tres a cuatro y cinco de los seis clientes cambiaron. Sus mensajes viejos están en una y los nuevos en otra: durante un rato, sin orden.

## ¿Cola o registro?

- Trabajo que hacer una vez, con reintentos: correos, facturas. **Cola**, como RabbitMQ.
- Hechos que interesan a varios, en orden, o que quieres releer. **Registro**, como Kafka.
- Pocos mensajes y ya tienes PostgreSQL: una tabla con `skip locked`. Sin nada nuevo que cuidar.

**Qué cedes:** en una partición, un mensaje lento o malo para a todos los de detrás.

**En la entrevista:** «Hay retraso y añades lectores, pero no mejora. ¿Por qué?» «Quizá ya hay uno por partición, o todo el retraso está en una con una clave caliente».
