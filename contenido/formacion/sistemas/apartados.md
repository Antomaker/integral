Llega un pedido con un dato que tu programa no entiende. Falla, la cola lo entrega otra vez, falla, otra vez… En una cola clásica de RabbitMQ lo intentó **casi 5.000 veces en dos segundos**. Es un mensaje envenenado.

La solución: un número máximo de intentos y, después, **apartarlo** en otra cola (*dead-letter queue*).

```java
@Bean
Queue pedidosPagados() {
    return QueueBuilder.durable("pedidos.pagados").quorum()
            .deliveryLimit(3)
            .deadLetterExchange("")
            .deadLetterRoutingKey("pedidos.apartados")
            .build();
}

@Bean
Queue pedidosApartados() {
    return QueueBuilder.durable("pedidos.apartados").quorum().build();
}

@RabbitListener(queues = "pedidos.pagados")
void preparar(String pedido) { … }
```

Con Spring Boot 4.2 la dependencia es `spring-boot-starter-rabbitmq`. Si `preparar` termina, Spring avisa a la cola. Si lanza una excepción, lo devuelve. El pedido malo se intentó cuatro veces, la primera y tres más, y acabó en `pedidos.apartados`. Los demás siguieron.

## Una trampa reciente

Si hablas con RabbitMQ sin Spring, hay dos formas de devolver un mensaje. Las probamos en la versión 4.4 con límite 3:

| Cómo se devuelve | Intentos | ¿Apartado? |
|---|---|---|
| `basicReject` | 4 | sí |
| El consumidor se cae | 4 | sí |
| `basicNack` | más de 1.400, y seguía | **no** |

Desde RabbitMQ 4.3, `nack` no cuenta para el límite. Un programa que funcionaba en la 4.2 puede quedarse dando vueltas al actualizar.

## No todos los fallos son iguales

- **De paso:** la base no contesta. Merece otro intento, dejando pasar un rato cada vez mayor.
- **Definitivo:** falta un campo. Repetirlo no lo arregla: apártalo a la primera.

Si la base se cae diez minutos y gastas los tres intentos en un segundo, apartas **todos** los pedidos buenos.

## Lo apartado hay que mirarlo

Una cola de apartados sin alarma es una papelera. Uno solo ya merece un aviso. Después: entender la causa, arreglarla y **devolverlos poco a poco**. Han pasado horas, así que algunos quizá ya no sirven, y otros quizá ya se hicieron.

**Qué cedes:** al apartar uno, los siguientes le adelantan. Si el orden importa, apartar lo rompe.

**En la entrevista:** «Hay 3.000 mensajes apartados. ¿Los reenvías?» «Primero miro por qué fallaron. Si no está arreglado, vuelven a caer».
