A las tres de la mañana alguien pregunta: «¿está viva la aplicación?». **Actuator** añade direcciones que lo contestan.

```json
GET /actuator/health
{ "status": "UP" }
```

## Dos preguntas que no son la misma

- **Liveness**, ¿sigue vivo el proceso? Si no, **reinícialo**.
- **Readiness**, ¿puede atender ahora? Si no, **no le mandes tráfico**, pero no lo mates: quizá está arrancando o esperando a la base.

Confundirlas hace daño. Si la base cae y lo cuentas como *liveness*, el orquestador reiniciará todas tus instancias una y otra vez, y eso no arregla la base.

Para que la caída de la base quite tráfico, hay que incluirla en el grupo de *readiness*:

```properties
management.endpoint.health.group.readiness.include=readinessState,db
```

## Lo que no se publica

Expón solo lo que uses. `/actuator/heapdump` descarga **la memoria entera** del programa, con contraseñas y datos de clientes dentro.

## El registro

```java
private static final Logger log = LoggerFactory.getLogger(Pedidos.class);
log.info("Pedido {} confirmado", id);
```

SLF4J da niveles, formato y destino, y por eso se puede buscar en él. `System.out.println`, no. Y nunca escribas secretos: el registro es otra base de datos que alguien puede leer.

**Qué cedes:** cada dirección que abres es una puerta más que vigilar. Actuator no está en el taller y aquí no se ha ejecutado.
